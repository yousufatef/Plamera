import { and, desc, eq, sql } from "drizzle-orm";
import { connection } from "next/server";

import { getDatabase } from "@/db";
import { projects } from "@/db/schema/community";
import { paymentMethods, reconciliations, transactions } from "@/db/schema/finance";
import { hasDatabaseUrl } from "@/lib/env";
import { canAccessFinance, requireActor } from "@/lib/permissions";

export async function getPublicFinance() {
  await connection();
  const totals = { contribution: BigInt(0), expense: BigInt(0) };
  if (!hasDatabaseUrl()) return totals;
  const rows = await getDatabase().select({
    type: transactions.type, amount: sql`sum(${transactions.amount})`.mapWith(BigInt),
  }).from(transactions).where(eq(transactions.status, "approved")).groupBy(transactions.type);
  for (const row of rows) totals[row.type] = row.amount;
  return totals;
}

export async function getResidentFinance() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return { expenses: [], methods: [], summaries: [] };
  const db = getDatabase();
  const [expenses, methods, summaries] = await Promise.all([
    db.select({ id: transactions.id, amount: transactions.amount, reason: transactions.reason, project: projects.name })
      .from(transactions).leftJoin(projects, eq(transactions.projectId, projects.id))
      .where(and(eq(transactions.type, "expense"), eq(transactions.status, "approved")))
      .orderBy(desc(transactions.createdAt)),
    db.select({ id: paymentMethods.id, label: paymentMethods.label, details: paymentMethods.details })
      .from(paymentMethods).where(eq(paymentMethods.active, true)),
    db.select({ month: reconciliations.month, summary: reconciliations.summary })
      .from(reconciliations).where(sql`${reconciliations.publishedAt} <= now()`).orderBy(desc(reconciliations.month)),
  ]);
  return { expenses, methods, summaries };
}

export async function getStaffFinance() {
  const actor = await requireActor();
  if (!canAccessFinance(actor)) return { entries: [], availableProjects: [], methods: [] };
  const db = getDatabase();
  const [entries, availableProjects, methods] = await Promise.all([
    db.select({
      id: transactions.id, type: transactions.type, amount: transactions.amount, status: transactions.status,
      reason: transactions.reason, createdBy: transactions.createdBy, project: projects.name, reversesId: transactions.reversesId,
    }).from(transactions).leftJoin(projects, eq(transactions.projectId, projects.id)).orderBy(desc(transactions.createdAt)),
    db.select({ id: projects.id, name: projects.name }).from(projects),
    db.select().from(paymentMethods),
  ]);
  return { entries, availableProjects, methods };
}
