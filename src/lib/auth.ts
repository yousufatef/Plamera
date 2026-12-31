import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber } from "better-auth/plugins";

import { getDatabase } from "../db";
import { accounts, authRateLimits, sessions, users, verifications } from "../db/schema/residents";

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters.");
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!baseURL) throw new Error("BETTER_AUTH_URL is required.");

  return betterAuth({
    appName: "حي بالميرا",
    secret,
    baseURL,
    database: drizzleAdapter(getDatabase(), {
      provider: "pg",
      schema: { user: users, session: sessions, account: accounts, verification: verifications, rateLimit: authRateLimits },
    }),
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/phone-number/send-otp": { window: 60, max: 3 },
        "/phone-number/verify": { window: 60, max: 6 },
      },
    },
    plugins: [phoneNumber({
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 3,
      phoneNumberValidator: (value) => /^\+201[0125]\d{8}$/.test(value),
      sendOTP: ({ phoneNumber, code }) => {
        if (process.env.NODE_ENV !== "development") throw new Error("OTP delivery provider is not configured.");
        console.info(`Palmera development OTP · …${phoneNumber.slice(-4)} · ${code}`);
      },
      signUpOnVerification: {
        getTempEmail: (value) => `${value.slice(1)}@resident.palmera.invalid`,
        getTempName: () => "ساكن بالميرا",
      },
    })],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  auth ??= createAuth();
  return auth;
}
