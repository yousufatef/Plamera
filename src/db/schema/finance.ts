import { sql } from "drizzle-orm";
import { bigint, boolean, check, date, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";

import { projects } from "./community";
import { users } from "./residents";

export const transactionType = pgEnum("transaction_type", ["contribution", "expense"]);
export const transactionStatus = pgEnum("transaction_status", ["pending", "approved", "rejected"]);

export const transactions = pgTable("transactions", {
  id: text("id").primaryKey(),
  type: transactionType("type").notNull(),
  amount: bigint("amount", { mode: "bigint" }).notNull(),
  projectId: text("project_id").references(() => projects.id),
  userId: text("user_id").references(() => users.id),
  status: transactionStatus("status").notNull().default("pending"),
  receiptNo: text("receipt_no").unique(),
  createdBy: text("created_by").notNull().references(() => users.id),
  approvedBy: text("approved_by").references(() => users.id),
  reversesId: text("reverses_id").references((): AnyPgColumn => transactions.id),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index().on(table.projectId, table.type, table.status),
  uniqueIndex("transactions_active_reversal").on(table.reversesId).where(sql`${table.status} <> 'rejected'`),
  check("transactions_nonzero_amount", sql`${table.amount} <> 0`),
  check("transactions_dual_control", sql`${table.approvedBy} is null or ${table.approvedBy} <> ${table.createdBy}`),
  check("transactions_approval_actor", sql`${table.status} <> 'approved' or ${table.approvedBy} is not null`),
  check("transactions_contribution_receipt", sql`${table.type} <> 'contribution' or ${table.receiptNo} is not null`),
  check("transactions_reversal_reason", sql`(${table.reversesId} is null and ${table.amount} > 0) or
    (${table.reversesId} is not null and ${table.amount} < 0 and nullif(trim(${table.reason}), '') is not null)`),
]);

export const reconciliations = pgTable("reconciliations", {
  month: date("month").primaryKey(),
  summary: text("summary").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

export const paymentMethods = pgTable("payment_methods", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: text("type").notNull(),
  label: text("label").notNull(),
  details: text("details").notNull(),
  active: boolean("active").notNull().default(false),
});
