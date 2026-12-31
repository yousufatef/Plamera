import { and, asc, eq, isNotNull } from "drizzle-orm";

import { getDatabase } from "@/db";
import { units, users } from "@/db/schema/residents";
import { allowsUnit, hasPermission, requireActor } from "@/lib/permissions";

export async function getResidencyUnits() {
  await requireActor();
  return getDatabase().select({ id: units.id, street: units.street, building: units.building, number: units.number })
    .from(units).orderBy(asc(units.street), asc(units.building), asc(units.number));
}

export async function getPendingResidents() {
  const actor = await requireActor();
  if (!hasPermission(actor, "residents.verify")) return [];
  const rows = await getDatabase().select({
    id: users.id, name: users.name, residencyType: users.residencyType,
    street: units.street, building: units.building, number: units.number,
  }).from(users).innerJoin(units, eq(users.unitId, units.id)).where(and(
    eq(users.verificationStatus, "unverified"),
    eq(users.phoneNumberVerified, true),
    isNotNull(users.privacyAcceptedAt),
  ));
  return rows.filter((unit) => allowsUnit(actor, "residents.verify", unit));
}
