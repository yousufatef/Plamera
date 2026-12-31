import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getDatabase } from "../db";
import { userPermissions, users } from "../db/schema/residents";
import { getAuth } from "./auth";

export type StaffPermission = "complaints.manage" | "residents.verify" | "news.publish" | "projects.manage" | "finance.create" | "finance.approve" | "finance.methods";

export const getActor = cache(async () => {
  if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET || !process.env.BETTER_AUTH_URL) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const db = getDatabase();
  const [person] = await db.select({
    id: users.id,
    name: users.name,
    unitId: users.unitId,
    verificationStatus: users.verificationStatus,
    phoneNumberVerified: users.phoneNumberVerified,
  }).from(users).where(eq(users.id, session.user.id));
  if (!person?.phoneNumberVerified || person.verificationStatus === "suspended") return null;

  const permissions = await db.select({
    permission: userPermissions.permission,
    street: userPermissions.street,
    building: userPermissions.building,
  }).from(userPermissions).where(eq(userPermissions.userId, person.id));

  return { ...person, permissions };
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

export function allowsUnit(
  actor: NonNullable<Awaited<ReturnType<typeof getActor>>>,
  permission: StaffPermission,
  unit: { street: string | null; building: string | null },
) {
  return actor.permissions.some((grant) => grant.permission === permission &&
    (grant.street === null || grant.street === unit.street) &&
    (grant.building === null || grant.building === unit.building));
}
