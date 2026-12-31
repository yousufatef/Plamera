import { asc, eq } from "drizzle-orm";

import { getDatabase } from "@/db";
import { userPermissions, users } from "@/db/schema/residents";
import { hasGlobalPermission, requireActor } from "@/lib/permissions";

export async function getStaffAccounts() {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "admins.manage")) return [];
  const grants = await getDatabase().select({
    id: users.id, name: users.name, email: users.email,
    permission: userPermissions.permission, street: userPermissions.street, building: userPermissions.building,
  }).from(userPermissions).innerJoin(users, eq(users.id, userPermissions.userId)).orderBy(asc(users.email));

  const accounts = new Map<string, {
    id: string; name: string; email: string; primary: boolean; globalPermissions: string[]; scoped: boolean;
  }>();
  for (const grant of grants) {
    const account = accounts.get(grant.id) ?? {
      id: grant.id, name: grant.name, email: grant.email, primary: false, globalPermissions: [], scoped: false,
    };
    if (grant.permission === "admins.manage") account.primary = true;
    else if (grant.street === null && grant.building === null) account.globalPermissions.push(grant.permission);
    else account.scoped = true;
    accounts.set(grant.id, account);
  }
  return [...accounts.values()];
}
