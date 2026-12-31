import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, eq, sql } from "drizzle-orm";

import type { DatabaseTransaction } from "@/db";
import { accounts, sessions, users } from "@/db/schema/residents";

export async function lockCredentialEmail(tx: DatabaseTransaction, email: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`palmera:credential:${email}`}, 0))`);
}

export async function savePassword(tx: DatabaseTransaction, userId: string, passwordHash: string) {
  const [saved] = await tx.insert(accounts).values({
    id: randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: passwordHash,
    updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: [accounts.providerId, accounts.accountId],
    set: { password: passwordHash, updatedAt: new Date() },
    setWhere: eq(accounts.userId, userId),
  }).returning({ id: accounts.id });
  if (!saved) throw new Error("Could not save credential for this account.");
}

export async function createCredentialUser(tx: DatabaseTransaction, details: {
  name: string;
  email: string;
  contactPhone: string;
  passwordHash: string;
}) {
  const [user] = await tx.insert(users).values({
    id: randomUUID(),
    email: details.email,
    name: details.name,
    contactPhone: details.contactPhone || null,
    privacyAcceptedAt: new Date(),
  }).onConflictDoNothing({ target: users.email }).returning({ id: users.id });
  if (!user) return null;
  await savePassword(tx, user.id, details.passwordHash);
  return user.id;
}

export async function endSessions(tx: DatabaseTransaction, userId: string) {
  await tx.delete(sessions).where(eq(sessions.userId, userId));
}

export async function getCurrentCredential(tx: DatabaseTransaction, userId: string) {
  const [credential] = await tx.select({ password: accounts.password }).from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.accountId, userId), eq(accounts.providerId, "credential")));
  return credential?.password;
}

export { hashPassword };
