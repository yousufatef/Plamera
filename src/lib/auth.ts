import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { getDatabase, type DatabaseTransaction } from "../db";
import { accounts, authRateLimits, sessions, users, verifications } from "../db/schema/residents";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../features/residents/account-schema";

export function getAuthSecret() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters.");
  return secret;
}

export function getAuthOrigin() {
  const value = process.env.BETTER_AUTH_URL;
  if (!value) throw new Error("BETTER_AUTH_URL is required.");
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol) || url.origin === "null" || url.username || url.password) {
    throw new Error("BETTER_AUTH_URL must be a valid site origin.");
  }
  return url.origin;
}

function createAuth(database: ReturnType<typeof getDatabase> | DatabaseTransaction = getDatabase()) {
  return betterAuth({
    appName: "حي بالميرا",
    secret: getAuthSecret(),
    baseURL: getAuthOrigin(),
    database: drizzleAdapter(database, {
      provider: "pg",
      schema: { user: users, session: sessions, account: accounts, verification: verifications, rateLimit: authRateLimits },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      requireEmailVerification: false,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const [person] = await database.select({ status: users.verificationStatus }).from(users).where(eq(users.id, session.userId));
            if (!person || person.status === "suspended") return false;
          },
        },
      },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
      },
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth(transaction?: DatabaseTransaction) {
  if (transaction) return createAuth(transaction);
  auth ??= createAuth();
  return auth;
}
