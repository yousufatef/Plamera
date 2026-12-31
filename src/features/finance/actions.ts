"use server";

import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog, projects } from "@/db/schema/community";
import { paymentMethods, reconciliations, transactions } from "@/db/schema/finance";
import { hasGlobalPermission, requireActor } from "@/lib/permissions";

const amountSchema = z.string().trim().regex(/^\d{1,12}(?:\.\d{1,2})?$/).transform((value) => {
  const [whole, fractional = ""] = value.split(".");
  return BigInt(whole) * BigInt(100) + BigInt(fractional.padEnd(2, "0"));
}).refine((amount) => amount > BigInt(0));

function refreshFinance() {
  revalidatePath("/admin/finance");
  revalidatePath("/portal/finance");
  revalidatePath("/finance");
  revalidatePath("/projects");
  revalidatePath("/");
}

export async function createTransaction(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "finance.create")) return;
  const parsed = z.object({
    type: z.enum(["contribution", "expense"]),
    amount: amountSchema,
    projectId: z.string().max(100),
    reason: z.string().trim().min(3).max(300),
  }).safeParse({
    type: form.get("type"), amount: form.get("amount"), projectId: form.get("projectId"), reason: form.get("reason"),
  });
  if (!parsed.success) return;
  const { type, amount, projectId, reason } = parsed.data;
  const id = randomUUID();

  await getDatabase().transaction(async (tx) => {
    if (projectId) {
      const [project] = await tx.select({ id: projects.id }).from(projects).where(eq(projects.id, projectId));
      if (!project) return;
    }
    await tx.insert(transactions).values({
      id, type, amount, projectId: projectId || null, createdBy: actor.id, reason,
      receiptNo: type === "contribution" ? id : null,
    });
    await tx.insert(auditLog).values({ actorId: actor.id, action: "finance.create", entity: "transaction", entityId: id });
  });
  refreshFinance();
}

export async function reviewTransaction(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "finance.approve")) return;
  const parsed = z.object({ id: z.string().min(1).max(160), status: z.enum(["approved", "rejected"]) })
    .safeParse({ id: form.get("id"), status: form.get("status") });
  if (!parsed.success) return;
  const { id, status } = parsed.data;

  await getDatabase().transaction(async (tx) => {
    const [entry] = await tx.select({ createdBy: transactions.createdBy }).from(transactions).where(eq(transactions.id, id)).for("update");
    if (!entry || entry.createdBy === actor.id) return;
    const [reviewed] = await tx.update(transactions).set({
      status, approvedBy: status === "approved" ? actor.id : null,
    }).where(and(eq(transactions.id, id), eq(transactions.status, "pending"))).returning({ id: transactions.id });
    if (reviewed) await tx.insert(auditLog).values({
      actorId: actor.id, action: "finance." + status, entity: "transaction", entityId: id, after: { status },
    });
  });
  refreshFinance();
}

export async function createReversal(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "finance.create")) return;
  const parsed = z.object({ id: z.string().min(1).max(160), reason: z.string().trim().min(5).max(300) })
    .safeParse({ id: form.get("id"), reason: form.get("reason") });
  if (!parsed.success) return;

  await getDatabase().transaction(async (tx) => {
    const [original] = await tx.select().from(transactions).where(eq(transactions.id, parsed.data.id)).for("update");
    if (!original || original.status !== "approved" || original.amount <= BigInt(0)) return;
    const id = randomUUID();
    const [reversal] = await tx.insert(transactions).values({
      id, type: original.type, amount: -original.amount, projectId: original.projectId, userId: original.userId,
      receiptNo: original.type === "contribution" ? id : null, createdBy: actor.id, reversesId: original.id, reason: parsed.data.reason,
    }).onConflictDoNothing().returning({ id: transactions.id });
    if (reversal) await tx.insert(auditLog).values({
      actorId: actor.id, action: "finance.request_reversal", entity: "transaction", entityId: id,
      after: { reversesId: original.id },
    });
  });
  refreshFinance();
}

export async function savePaymentMethod(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "finance.methods")) return;
  const parsed = z.object({
    type: z.string().trim().min(2).max(40),
    label: z.string().trim().min(3).max(100),
    details: z.string().trim().min(3).max(400),
  }).safeParse({ type: form.get("type"), label: form.get("label"), details: form.get("details") });
  if (!parsed.success) return;
  await getDatabase().transaction(async (tx) => {
    const [method] = await tx.insert(paymentMethods).values(parsed.data).returning({ id: paymentMethods.id });
    await tx.insert(auditLog).values({ actorId: actor.id, action: "finance.method.create", entity: "payment_method", entityId: method.id });
  });
  refreshFinance();
}

export async function togglePaymentMethod(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "finance.methods")) return;
  const parsed = z.object({ id: z.uuid(), active: z.enum(["true", "false"]) })
    .safeParse({ id: form.get("id"), active: form.get("active") });
  if (!parsed.success) return;
  const active = parsed.data.active === "true";
  await getDatabase().transaction(async (tx) => {
    const [method] = await tx.update(paymentMethods).set({ active }).where(eq(paymentMethods.id, parsed.data.id))
      .returning({ id: paymentMethods.id });
    if (method) await tx.insert(auditLog).values({
      actorId: actor.id, action: "finance.method.toggle", entity: "payment_method", entityId: method.id, after: { active },
    });
  });
  refreshFinance();
}

export async function publishReconciliation(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "finance.approve")) return;
  const parsed = z.object({
    month: z.string().regex(/^20\d{2}-(?:0[1-9]|1[0-2])$/),
    summary: z.string().trim().min(15).max(2000),
  }).safeParse({ month: form.get("month"), summary: form.get("summary") });
  if (!parsed.success) return;
  const month = parsed.data.month + "-01";
  const values = { summary: parsed.data.summary, publishedAt: new Date() };
  await getDatabase().transaction(async (tx) => {
    await tx.insert(reconciliations).values({ month, ...values }).onConflictDoUpdate({ target: reconciliations.month, set: values });
    await tx.insert(auditLog).values({ actorId: actor.id, action: "finance.reconcile.publish", entity: "reconciliation", entityId: month });
  });
  refreshFinance();
}
