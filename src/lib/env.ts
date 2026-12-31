import { z } from "zod";

const databaseUrlSchema = z.url({ protocol: /^postgres(?:ql)?$/ });

export function getDatabaseUrl() {
  const result = databaseUrlSchema.safeParse(process.env.DATABASE_URL);
  if (!result.success) throw new Error("Set DATABASE_URL to a valid PostgreSQL connection string.");
  return result.data;
}

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL);
}
