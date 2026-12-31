import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getDatabase } from "../db";
import { userPermissions, users } from "../db/schema/residents";
import type { DelegatedPermission } from "../features/residents/staff-permissions";
import { getAuth } from "./auth";

export type StaffPermission = DelegatedPermission | "admins.manage";

export const getActor = cache(async () => {
  const requestHeaders = await headers();
  if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET || !process.env.BETTER_AUTH_URL) return null;
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const db = getDatabase();
  const [person] = await db.select({
    id: users.id,
    email: users.email,
    name: users.name,
    unitId: users.unitId,
    verificationStatus: users.verificationStatus,
  }).from(users).where(eq(users.id, session.user.id));
  if (!person || person.verificationStatus === "suspended") return null;

  const permissions = await db.select({
    permission: userPermissions.permission,
    street: userPermissions.street,
    building: userPermissions.building,
  }).from(userPermissions).where(eq(userPermissions.userId, person.id));

  return { ...person, permissions, sessionId: session.session.id };
});

export async function requireActor() {
  const actor = await getActor();
  if (!actor) redirect("/login");
  return actor;
}

export function hasPermission(actor: NonNullable<Awaited<ReturnType<typeof getActor>>>, permission: StaffPermission) {
  return actor.permissions.some((grant) => grant.permission === permission);
}

export function hasGlobalPermission(actor: NonNullable<Awaited<ReturnType<typeof getActor>>>, permission: StaffPermission) {
  return actor.permissions.some((grant) => grant.permission === permission && grant.street === null && grant.building === null);
}

export function canAccessFinance(actor: NonNullable<Awaited<ReturnType<typeof getActor>>>) {
  return hasGlobalPermission(actor, "finance.create") || hasGlobalPermission(actor, "finance.approve") ||
    hasGlobalPermission(actor, "finance.methods");
}

export function canManageAccounts(actor: NonNullable<Awaited<ReturnType<typeof getActor>>>) {
  return hasGlobalPermission(actor, "admins.manage") || hasGlobalPermission(actor, "residents.manage_accounts");
}

export function allowsUnit(
  actor: NonNullable<Awaited<ReturnType<typeof getActor>>>,
  permission: StaffPermission,
  unit: { street: string | null; building: string | null },
) {
  return actor.permissions.some((grant) => grant.permission === permission &&
    (grant.street === null || grant.street === unit.street) &&
    (grant.building === null || grant.building === unit.building));
}
