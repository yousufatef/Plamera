"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog, complaintHistory, complaints, complaintSupporters } from "@/db/schema/community";
import { units, users } from "@/db/schema/residents";
import { notifications } from "@/db/schema/records";
import { allowsUnit, hasPermission, requireActor } from "@/lib/permissions";

import { complaintCategories, complaintStatusLabels, nextComplaintStatus } from "./status";

const complaintForm = z.object({
  category: z.enum(Object.keys(complaintCategories)),
  description: z.string().trim().min(15).max(1500),
  location: z.string().trim().min(3).max(160),
  hideName: z.boolean(),
});

export async function createComplaint(form: FormData) {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return;
  const parsed = complaintForm.safeParse({
    category: form.get("category"),
    description: form.get("description"),
    location: form.get("location"),
    hideName: form.get("hideName") === "on",
  });
  if (!parsed.success) return;

  await getDatabase().transaction(async (tx) => {
    const [owner] = await tx.select({ status: users.verificationStatus }).from(users).where(eq(users.id, actor.id)).for("update");
    if (owner?.status !== "verified") return;
    const [complaint] = await tx.insert(complaints).values({ ...parsed.data, userId: actor.id }).returning({ id: complaints.id });
    await tx.insert(complaintHistory).values({ complaintId: complaint.id, toStatus: "submitted", changedBy: actor.id });
    await tx.insert(auditLog).values({
      actorId: actor.id, action: "complaint.submit", entity: "complaint", entityId: complaint.id,
    });
  });
  revalidatePath("/portal/complaints");
}

export async function advanceComplaint(form: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "complaints.manage")) return;
  const parsed = z.object({ complaintId: z.uuid(), expectedStatus: z.string() }).safeParse({
    complaintId: form.get("complaintId"), expectedStatus: form.get("expectedStatus"),
  });
  if (!parsed.success) return;

  await getDatabase().transaction(async (tx) => {
    const [current] = await tx.select({ userId: complaints.userId, status: complaints.status })
      .from(complaints).where(eq(complaints.id, parsed.data.complaintId)).for("update");
    if (!current || current.status !== parsed.data.expectedStatus) return;
    const [ownerUnit] = await tx.select({ street: units.street, building: units.building }).from(users)
      .leftJoin(units, eq(users.unitId, units.id)).where(eq(users.id, current.userId));
    if (!ownerUnit || !allowsUnit(actor, "complaints.manage", ownerUnit)) return;
    const upcoming = nextComplaintStatus[current.status];
    if (!upcoming) return;

    await tx.update(complaints).set({ status: upcoming }).where(eq(complaints.id, parsed.data.complaintId));
    await tx.insert(complaintHistory).values({
      complaintId: parsed.data.complaintId, fromStatus: current.status, toStatus: upcoming, changedBy: actor.id,
    });
    await tx.insert(auditLog).values({
      actorId: actor.id, action: "complaint.update_status", entity: "complaint", entityId: parsed.data.complaintId,
      before: { status: current.status }, after: { status: upcoming },
    });
    await tx.insert(notifications).values({ userId: current.userId, title: `حالة شكواك الآن «${complaintStatusLabels[upcoming]}».` });
  });
  revalidatePath("/admin/complaints");
  revalidatePath("/portal/complaints");
}

export async function shareComplaintSummary(form: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "complaints.manage")) return;
  const parsed = z.object({ complaintId: z.uuid(), summary: z.string().trim().max(600) }).safeParse({
    complaintId: form.get("complaintId"), summary: form.get("summary"),
  });
  if (!parsed.success) return;
  const { complaintId, summary } = parsed.data;
  if (summary.length > 0 && summary.length < 15) return;

  await getDatabase().transaction(async (tx) => {
    const [current] = await tx.select({ userId: complaints.userId, summary: complaints.publicSummary })
      .from(complaints).where(eq(complaints.id, complaintId)).for("update");
    if (!current) return;
    const [unit] = await tx.select({ street: units.street, building: units.building }).from(users)
      .leftJoin(units, eq(users.unitId, units.id)).where(eq(users.id, current.userId));
    if (!unit || !allowsUnit(actor, "complaints.manage", unit)) return;
    await tx.update(complaints).set({ publicSummary: summary || null }).where(eq(complaints.id, complaintId));
    await tx.insert(auditLog).values({
      actorId: actor.id, action: summary ? "complaint.share_summary" : "complaint.hide_summary", entity: "complaint",
      entityId: complaintId, before: { shared: Boolean(current.summary) }, after: { shared: Boolean(summary) },
    });
  });
  revalidatePath("/admin/complaints");
  revalidatePath("/portal/complaints");
}

export async function supportComplaint(form: FormData) {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return;
  const parsed = z.uuid().safeParse(form.get("complaintId"));
  if (!parsed.success) return;

  await getDatabase().transaction(async (tx) => {
    const [complaint] = await tx.select({
      ownerId: complaints.userId, summary: complaints.publicSummary, status: complaints.status,
    }).from(complaints).where(eq(complaints.id, parsed.data)).for("update");
    if (!complaint?.summary || complaint.ownerId === actor.id || complaint.status === "closed") return;
    const [supported] = await tx.insert(complaintSupporters).values({ complaintId: parsed.data, userId: actor.id })
      .onConflictDoNothing().returning({ id: complaintSupporters.complaintId });
    if (supported) await tx.insert(auditLog).values({
      actorId: actor.id, action: "complaint.support", entity: "complaint", entityId: supported.id,
    });
  });
  revalidatePath("/portal/complaints");
}
