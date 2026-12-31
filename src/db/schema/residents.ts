import { sql } from "drizzle-orm";
import { bigint, boolean, check, index, integer, jsonb, pgEnum, pgTable, text, timestamp, unique, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const residencyStatus = pgEnum("residency_status", ["unverified", "verified", "suspended"]);

export const units = pgTable("units", {
  id: text("id").primaryKey(),
  street: text("street").notNull(),
  building: text("building").notNull(),
  number: text("number").notNull(),
  maxAccounts: integer("max_accounts").notNull().default(2),
}, (table) => [
  unique().on(table.street, table.building, table.number),
  check("units_positive_capacity", sql`${table.maxAccounts} > 0`),
]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  contactPhone: text("phone_number"),
  residencyType: text("residency_type"),
  unitId: text("unit_id").references(() => units.id),
  verificationStatus: residencyStatus("verification_status").notNull().default("unverified"),
  privacyAcceptedAt: timestamp("privacy_accepted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index().on(table.unitId, table.verificationStatus)]);

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (table) => [index().on(table.userId)]);

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
}, (table) => [index().on(table.userId), unique().on(table.providerId, table.accountId)]);

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index().on(table.identifier)]);

export const userPermissions = pgTable("user_permissions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  permission: text("permission").notNull(),
  street: text("street"),
  building: text("building"),
}, (table) => [
  index().on(table.userId, table.permission),
  uniqueIndex("user_permissions_primary_admin").on(table.permission).where(sql`${table.permission} = 'admins.manage'`),
  check("primary_admin_global_scope", sql`${table.permission} <> 'admins.manage' or
    (${table.street} is null and ${table.building} is null)`),
]);

export const authRateLimits = pgTable("auth_rate_limits", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const accountAccessPurpose = pgEnum("account_access_purpose", [
  "resident_invite", "admin_invite", "password_reset", "bootstrap_admin",
]);

export const accountAccessLinks = pgTable("account_access_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  purpose: accountAccessPurpose("purpose").notNull(),
  email: text("email").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  issuerId: text("issuer_id").references(() => users.id),
  targetUserId: text("target_user_id").references(() => users.id, { onDelete: "cascade" }),
  requestedPermissions: jsonb("requested_permissions").$type<string[]>().notNull().default([]),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull().default(sql`now() + interval '24 hours'`),
  usedAt: timestamp("used_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
}, (table) => [
  index().on(table.email, table.purpose),
  index().on(table.issuerId),
  check("account_access_link_target", sql`(${table.purpose} = 'password_reset') = (${table.targetUserId} is not null)`),
  check("account_access_link_issuer", sql`(${table.purpose} = 'bootstrap_admin') = (${table.issuerId} is null)`),
]);
