import { sql } from "drizzle-orm";
import { bigint, boolean, check, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { users } from "./residents";

export const complaintStatus = pgEnum("complaint_status", ["submitted", "under_review", "in_progress", "resolved", "closed"]);
export const projectStatus = pgEnum("project_status", ["planned", "in_progress", "completed"]);

export const news = pgTable("news", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  category: text("category").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  approvedBy: text("approved_by").references(() => users.id, { onDelete: "set null" }),
}, (table) => [index().on(table.publishedAt)]);

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  targetCost: bigint("target_cost", { mode: "bigint" }).notNull(),
  executionPercent: integer("execution_percent").notNull().default(0),
  status: projectStatus("status").notNull().default("planned"),
}, (table) => [
  check("projects_nonnegative_cost", sql`${table.targetCost} >= 0`),
  check("projects_execution_range", sql`${table.executionPercent} between 0 and 100`),
]);

export const complaints = pgTable("complaints", {
  id: uuid("id").defaultRandom().primaryKey(),
  trackingNo: uuid("tracking_no").defaultRandom().notNull().unique(),
  userId: text("user_id").notNull().references(() => users.id),
  category: text("category").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  hideName: boolean("hide_name").notNull().default(false),
  publicSummary: text("public_summary"),
  status: complaintStatus("status").notNull().default("submitted"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index().on(table.userId, table.createdAt)]);

export const complaintHistory = pgTable("complaint_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  complaintId: uuid("complaint_id").notNull().references(() => complaints.id),
  fromStatus: complaintStatus("from_status"),
  toStatus: complaintStatus("to_status").notNull(),
  changedBy: text("changed_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index().on(table.complaintId, table.createdAt)]);

export const complaintSupporters = pgTable("complaint_supporters", {
  complaintId: uuid("complaint_id").notNull().references(() => complaints.id),
  userId: text("user_id").notNull().references(() => users.id),
}, (table) => [primaryKey({ columns: [table.complaintId, table.userId] })]);

export const auditLog = pgTable("audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: text("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
