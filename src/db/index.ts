import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";

import { getDatabaseUrl } from "../lib/env";

function openDatabase() {
  const pool = new Pool({ connectionString: getDatabaseUrl(), connectionTimeoutMillis: 10_000, max: 5 });
  return { pool, db: drizzle(pool) };
}

const globalDatabase = globalThis as typeof globalThis & {
  palmeraDatabase?: ReturnType<typeof openDatabase>;
};

export function getDatabase() {
  globalDatabase.palmeraDatabase ??= openDatabase();
  return globalDatabase.palmeraDatabase.db;
}

export type DatabaseTransaction = Parameters<Parameters<ReturnType<typeof getDatabase>["transaction"]>[0]>[0];

export async function closeDatabase() {
  const connection = globalDatabase.palmeraDatabase;
  delete globalDatabase.palmeraDatabase;
  await connection?.pool.end();
}
