import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, inArray, isNull, sql } from "drizzle-orm";

import { getDatabase, type DatabaseTransaction } from "@/db";
import { auditLog } from "@/db/schema/community";
import { accountAccessLinks, sessions, userPermissions, users } from "@/db/schema/residents";
import { getAuthOrigin } from "@/lib/auth";
import { createCredentialUser, endSessions, hashPassword, lockCredentialEmail, savePassword } from "./credentials";
import { staffPermissionLabels } from "./staff-permissions";

type AccessPurpose = typeof accountAccessLinks.$inferInsert.purpose;
type AccessLink = typeof accountAccessLinks.$inferSelect;
const invitePurposes = ["resident_invite", "admin_invite", "bootstrap_admin"] as const;
const managerPermission = "admins.manage";

export const tokenPattern = /^[a-zA-Z0-9_-]{43}$/;

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function lockBootstrap(tx: DatabaseTransaction) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('palmera:primary-admin', 0))`);
}

function unusedLink() {
  return and(isNull(accountAccessLinks.usedAt), isNull(accountAccessLinks.revokedAt));
}

export async function hasPendingInvitation(tx: DatabaseTransaction, email: string) {
  const [link] = await tx.select({ id: accountAccessLinks.id }).from(accountAccessLinks).where(and(
    eq(accountAccessLinks.email, email), inArray(accountAccessLinks.purpose, invitePurposes),
    unusedLink(), gt(accountAccessLinks.expiresAt, sql`clock_timestamp()`),
  )).limit(1);
  return Boolean(link);
}

export async function revokeResetLinks(tx: DatabaseTransaction, userId: string) {
  await tx.update(accountAccessLinks).set({ revokedAt: new Date() }).where(and(
    eq(accountAccessLinks.targetUserId, userId), eq(accountAccessLinks.purpose, "password_reset"), unusedLink(),
  ));
}

async function issueLink(tx: DatabaseTransaction, data: Omit<typeof accountAccessLinks.$inferInsert, "tokenHash">) {
  const raw = randomBytes(32).toString("base64url");
  const [link] = await tx.insert(accountAccessLinks).values({ ...data, tokenHash: tokenHash(raw) })
    .returning({ id: accountAccessLinks.id, expiresAt: accountAccessLinks.expiresAt });
  await tx.insert(auditLog).values({
    actorId: data.issuerId, action: "account.link.issue", entity: "account_access_link", entityId: link.id,
    after: { purpose: data.purpose, targetUserId: data.targetUserId, permissions: data.requestedPermissions },
  });
  const path = data.purpose === "password_reset" ? "/account/reset-password" : "/account/invitation";
  return { url: new URL(`${path}#token=${raw}`, getAuthOrigin()).href, expiresAt: link.expiresAt };
}

async function getUser(tx: DatabaseTransaction, email: string) {
  const [user] = await tx.select({
    id: users.id, verificationStatus: users.verificationStatus,
  }).from(users).where(eq(users.email, email));
  return user;
}

async function hasManager(tx: DatabaseTransaction) {
  const [manager] = await tx.select({ id: userPermissions.id }).from(userPermissions)
    .where(eq(userPermissions.permission, managerPermission)).limit(1);
  return Boolean(manager);
}

export async function issueBootstrapLink(email: string) {
  return getDatabase().transaction(async (tx) => {
    await lockBootstrap(tx);
    await lockCredentialEmail(tx, email);
    if (await hasManager(tx) || await getUser(tx, email)) return null;
    await tx.update(accountAccessLinks).set({ revokedAt: new Date() }).where(and(
      eq(accountAccessLinks.purpose, "bootstrap_admin"), unusedLink(),
    ));
    if (await hasPendingInvitation(tx, email)) return null;
    return issueLink(tx, { email, purpose: "bootstrap_admin" });
  });
}

export async function getIssuerPermissions(tx: DatabaseTransaction, issuerId: string, sessionId?: string) {
  const [issuer] = await tx.select({ status: users.verificationStatus }).from(users)
    .where(eq(users.id, issuerId)).for("update");
  if (!issuer || issuer.status === "suspended") return [];
  if (sessionId) {
    const [session] = await tx.select({ id: sessions.id }).from(sessions).where(and(
      eq(sessions.id, sessionId), eq(sessions.userId, issuerId), gt(sessions.expiresAt, sql`clock_timestamp()`),
    ));
    if (!session) return [];
  }
  const grants = await tx.select({ permission: userPermissions.permission }).from(userPermissions).where(and(
    eq(userPermissions.userId, issuerId), isNull(userPermissions.street), isNull(userPermissions.building),
  ));
  return grants.map((grant) => grant.permission);
}

async function getGrantAuthority(tx: DatabaseTransaction, input: {
  issuerId: string; purpose: AccessPurpose; targetUserId?: string | null; sessionId?: string;
}) {
  const grants = await getIssuerPermissions(tx, input.issuerId, input.sessionId);
  if (grants.includes(managerPermission)) return true;
  if (!grants.includes("residents.manage_accounts")) return false;
  if (input.purpose === "resident_invite") return true;
  if (input.purpose !== "password_reset" || !input.targetUserId) return false;
  const [staffGrant] = await tx.select({ id: userPermissions.id }).from(userPermissions)
    .where(eq(userPermissions.userId, input.targetUserId)).limit(1);
  return !staffGrant;
}

export async function issueStaffLink(input: {
  issuerId: string;
  sessionId: string;
  email: string;
  purpose: Exclude<AccessPurpose, "bootstrap_admin">;
  permissions: string[];
}) {
  return getDatabase().transaction(async (tx) => {
    await lockCredentialEmail(tx, input.email);
    const existing = await getUser(tx, input.email);
    const target = input.purpose === "password_reset" ? existing : undefined;
    if (input.purpose === "password_reset" ? (!target || target.verificationStatus === "suspended") : Boolean(existing)) return null;
    if (!await getGrantAuthority(tx, { ...input, targetUserId: target?.id })) return null;

    if (target) {
      await revokeResetLinks(tx, target.id);
    } else {
      const [current] = await tx.select({ purpose: accountAccessLinks.purpose, issuerId: accountAccessLinks.issuerId })
        .from(accountAccessLinks).where(and(eq(accountAccessLinks.email, input.email),
          inArray(accountAccessLinks.purpose, invitePurposes), unusedLink(),
          gt(accountAccessLinks.expiresAt, sql`clock_timestamp()`))).limit(1);
      if (current && (current.purpose !== input.purpose || current.issuerId !== input.issuerId)) return null;
      await tx.update(accountAccessLinks).set({ revokedAt: new Date() }).where(and(
        eq(accountAccessLinks.email, input.email), eq(accountAccessLinks.purpose, input.purpose), unusedLink(),
      ));
    }
    return issueLink(tx, {
      email: input.email, issuerId: input.issuerId, purpose: input.purpose, targetUserId: target?.id,
      requestedPermissions: input.purpose === "admin_invite" ? input.permissions : [],
    });
  });
}

async function acceptInvitation(tx: DatabaseTransaction, link: AccessLink, details: {
  name: string; contactPhone: string; passwordHash: string;
}) {
  if (await getUser(tx, link.email)) return null;
  if (link.purpose === "bootstrap_admin" && await hasManager(tx)) return null;
  const userId = await createCredentialUser(tx, { ...details, email: link.email });
  if (!userId) return null;

  const permissions = link.purpose === "bootstrap_admin"
    ? [managerPermission, ...Object.keys(staffPermissionLabels)]
    : link.purpose === "admin_invite" ? link.requestedPermissions.filter((permission) => Object.hasOwn(staffPermissionLabels, permission)) : [];
  if (permissions.length) {
    await tx.insert(userPermissions).values(permissions.map((permission) => ({
      id: `credential-${userId}-${permission}`, userId, permission,
    })));
  }
  return userId;
}

export async function consumeAccountLink(input: {
  token: string;
  mode: "invite" | "reset";
  name: string;
  contactPhone: string;
  password: string;
}) {
  const hash = tokenHash(input.token);
  return getDatabase().transaction(async (tx) => {
    const [candidate] = await tx.select({
      email: accountAccessLinks.email, purpose: accountAccessLinks.purpose,
    }).from(accountAccessLinks).where(eq(accountAccessLinks.tokenHash, hash));
    if (!candidate || (candidate.purpose === "password_reset") !== (input.mode === "reset")) return false;

    if (candidate.purpose === "bootstrap_admin") await lockBootstrap(tx);
    await lockCredentialEmail(tx, candidate.email);
    const [link] = await tx.select().from(accountAccessLinks).where(and(
      eq(accountAccessLinks.tokenHash, hash), unusedLink(), gt(accountAccessLinks.expiresAt, sql`clock_timestamp()`),
    )).for("update");
    if (!link) return false;
    if (link.issuerId && !await getGrantAuthority(tx, {
      issuerId: link.issuerId, purpose: link.purpose, targetUserId: link.targetUserId,
    })) return false;

    let userId;
    if (link.purpose === "password_reset") {
      const target = await getUser(tx, link.email);
      if (!target || target.id !== link.targetUserId || target.verificationStatus === "suspended") return false;
      userId = target.id;
      await savePassword(tx, userId, await hashPassword(input.password));
      await endSessions(tx, userId);
    } else {
      userId = await acceptInvitation(tx, link, {
        name: input.name, contactPhone: input.contactPhone, passwordHash: await hashPassword(input.password),
      });
      if (!userId) return false;
    }
    await tx.update(accountAccessLinks).set({ usedAt: new Date() }).where(eq(accountAccessLinks.id, link.id));
    if (link.purpose === "password_reset") await revokeResetLinks(tx, userId);
    await tx.insert(auditLog).values({
      actorId: userId, action: "account.link.redeem", entity: "account_access_link", entityId: link.id,
      after: { purpose: link.purpose },
    });
    return true;
  });
}
