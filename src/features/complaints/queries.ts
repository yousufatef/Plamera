import { count, desc, eq, isNotNull, sql } from "drizzle-orm";

import { getDatabase } from "@/db";
import { complaints, complaintSupporters } from "@/db/schema/community";
import { units, users } from "@/db/schema/residents";
import { allowsUnit, hasPermission, requireActor } from "@/lib/permissions";

const complaintFields = {
  id: complaints.id,
  trackingNo: complaints.trackingNo,
  status: complaints.status,
  location: complaints.location,
  description: complaints.description,
  category: complaints.category,
  createdAt: complaints.createdAt,
};

export async function getOwnComplaints() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return [];
  return getDatabase().select(complaintFields).from(complaints)
    .where(eq(complaints.userId, actor.id)).orderBy(desc(complaints.createdAt));
}

export async function getStaffComplaints() {
  const actor = await requireActor();
  if (!hasPermission(actor, "complaints.manage")) return [];
  const rows = await getDatabase().select({
    ...complaintFields, street: units.street, building: units.building, publicSummary: complaints.publicSummary,
  })
    .from(complaints).innerJoin(users, eq(complaints.userId, users.id)).leftJoin(units, eq(users.unitId, units.id))
    .orderBy(desc(complaints.createdAt));
  return rows.filter((row) => allowsUnit(actor, "complaints.manage", row));
}

export async function getSharedComplaints() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return [];
  return getDatabase().select({
    id: complaints.id,
    status: complaints.status,
    summary: complaints.publicSummary,
    supporters: count(complaintSupporters.userId),
    supported: sql<boolean>`coalesce(bool_or(${complaintSupporters.userId} = ${actor.id}), false)`,
    owned: sql<boolean>`${complaints.userId} = ${actor.id}`,
  }).from(complaints)
    .leftJoin(complaintSupporters, eq(complaintSupporters.complaintId, complaints.id))
    .where(isNotNull(complaints.publicSummary)).groupBy(complaints.id).orderBy(desc(complaints.createdAt));
}
