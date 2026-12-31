import { loadEnvConfig } from "@next/env";

import { closeDatabase } from "./index";
import { emailSchema } from "../features/residents/account-schema";
import { issueBootstrapLink } from "../features/residents/access-links";

async function bootstrap() {
  const development = process.env.NODE_ENV !== "production";
  if (!development && !process.env.DATABASE_URL) {
    throw new Error("Set DATABASE_URL explicitly for a production bootstrap.");
  }
  loadEnvConfig(process.cwd(), development, {
    info() {},
    error() { throw new Error("Could not load the environment."); },
  });
  const email = emailSchema.safeParse(process.env.PALMERA_PRIMARY_ADMIN_EMAIL);
  if (!email.success) throw new Error("Set PALMERA_PRIMARY_ADMIN_EMAIL to the primary manager's email.");

  const link = await issueBootstrapLink(email.data);
  if (!link) throw new Error("A primary manager already exists or that email is already reserved.");

  console.log("Open this private link to set up the primary manager. It expires after 24 hours.");
  console.log(link.url);
}

bootstrap().catch((error: unknown) => {
  const knownErrors = new Set([
    "Set DATABASE_URL explicitly for a production bootstrap.",
    "Could not load the environment.",
    "Set PALMERA_PRIMARY_ADMIN_EMAIL to the primary manager's email.",
    "A primary manager already exists or that email is already reserved.",
  ]);
  console.error(error instanceof Error && knownErrors.has(error.message)
    ? error.message : "Bootstrap failed. Check the database migration and environment.");
  process.exitCode = 1;
}).finally(closeDatabase);
