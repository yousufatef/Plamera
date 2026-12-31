"use server";

import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog } from "@/db/schema/community";
import { accountAccessLinks, userPermissions, users } from "@/db/schema/residents";
import { canManageAccounts, hasGlobalPermission, requireActor } from "@/lib/permissions";

import { emailSchema } from "./account-schema";
import { getIssuerPermissions, issueStaffLink, revokeResetLinks } from "./access-links";
import { endSessions, lockCredentialEmail } from "./credentials";
import { staffPermissionLabels, type DelegatedPermission } from "./staff-permissions";

const permissionsSchema = z.array(z.enum(Object.keys(staffPermissionLabels) as DelegatedPermission[]));
type LinkResult = { error?: string; url?: string; expiresAt?: string };

export async function issueAccountLink(_previous: LinkResult, form: FormData): Promise<LinkResult> {
  const actor = await requireActor();
  if (!canManageAccounts(actor)) return { error: "ليس لديك صلاحية إدارة الحسابات." };
  const input = z.object({
    email: emailSchema,
    purpose: z.enum(["resident_invite", "admin_invite", "password_reset"]),
    permissions: permissionsSchema,
  }).safeParse({ email: form.get("email"), purpose: form.get("purpose"), permissions: form.getAll("permissions") });
  if (!input.success) return { error: "راجع الإيميل والبيانات." };
  if (input.data.purpose === "admin_invite" &&
    (!hasGlobalPermission(actor, "admins.manage") || input.data.permissions.length === 0)) {
    return { error: "دعوة الأدمن تحتاج صلاحية المدير الرئيسي واختيار صلاحية واحدة على الأقل." };
  }

  const link = await issueStaffLink({
    ...input.data,
    permissions: [...new Set(input.data.permissions)],
    issuerId: actor.id,
    sessionId: actor.sessionId,
  });
  if (!link) return { error: "تعذّر إنشاء الرابط. راجع نوع الرابط وحالة الحساب وصلاحياتك." };
  return { url: link.url, expiresAt: link.expiresAt.toISOString() };
}

export async function manageStaffPermissions(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "admins.manage")) return;
  const input = z.object({
    id: z.string().min(1).max(160),
    operation: z.enum(["update", "revoke"]),
    permissions: permissionsSchema,
  }).safeParse({
    id: form.get("id"), operation: form.get("operation"), permissions: form.getAll("permissions"),
  });
  if (!input.success || input.data.id === actor.id) return;
  const { id, operation } = input.data;
  const newPermissions = [...new Set(input.data.permissions)];
  if (operation === "update" && newPermissions.length === 0) return;

  await getDatabase().transaction(async (tx) => {
    const [target] = await tx.select({ email: users.email }).from(users).where(eq(users.id, id));
    if (!target) return;
    await lockCredentialEmail(tx, target.email);
    const authority = await getIssuerPermissions(tx, actor.id, actor.sessionId);
    if (!authority.includes("admins.manage")) return;

    const [staff] = await tx.select({ id: users.id }).from(users).where(eq(users.id, id)).for("update");
    if (!staff) return;
    const before = await tx.select({
      permission: userPermissions.permission, street: userPermissions.street, building: userPermissions.building,
    }).from(userPermissions).where(eq(userPermissions.userId, id));
    if (!before.length || before.some((grant) => grant.permission === "admins.manage")) return;
    const allForUser = eq(userPermissions.userId, id);
    await tx.delete(userPermissions).where(operation === "revoke" ? allForUser :
      and(allForUser, isNull(userPermissions.street), isNull(userPermissions.building)));
    if (operation === "update") {
      await tx.insert(userPermissions).values(newPermissions.map((permission) => ({
        id: randomUUID(), userId: id, permission,
      })));
    }
    await tx.update(accountAccessLinks).set({ revokedAt: new Date() }).where(and(
      eq(accountAccessLinks.issuerId, id), isNull(accountAccessLinks.usedAt), isNull(accountAccessLinks.revokedAt),
    ));
    await revokeResetLinks(tx, id);
    await endSessions(tx, id);
    await tx.insert(auditLog).values({
      actorId: actor.id, action: operation === "revoke" ? "account.staff.revoke" : "account.staff.permissions",
      entity: "user", entityId: id, before: { grants: before },
      after: { globalGrants: operation === "update" ? newPermissions : [] },
    });
  });
  revalidatePath("/admin/accounts");
}
