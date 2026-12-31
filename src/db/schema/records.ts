import { boolean, index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { users } from "./residents";
import { projects } from "./community";

export const projectUpdates = pgTable("project_updates", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id),
  body: text("body").notNull(),
  createdBy: text("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index().on(table.projectId, table.createdAt)]);

export const attachments = pgTable("attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerType: text("owner_type").notNull(),
  ownerId: text("owner_id").notNull(),
  key: text("key").notNull().unique(),
  visibility: text("visibility").notNull().default("staff"),
}, (table) => [index().on(table.ownerType, table.ownerId)]);

export const contacts = pgTable("contacts", {
  id: uuid("id").defaultRandom().primaryKey(),
  label: text("label").notNull(),
  phone: text("phone").notNull(),
  visibility: text("visibility").notNull().default("resident"),
  active: boolean("active").notNull().default(true),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index().on(table.userId, table.createdAt)]);
