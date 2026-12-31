import { createHmac, randomUUID } from "node:crypto";
import { toNextJsHandler } from "better-auth/next-js";
import { eq } from "drizzle-orm";

import { getDatabase } from "@/db";
import { auditLog } from "@/db/schema/community";
import { authRateLimits, users } from "@/db/schema/residents";
import { getAuth, getAuthOrigin, getAuthSecret } from "@/lib/auth";

import { loginSchema } from "./account-schema";
import { lockCredentialEmail } from "./credentials";

const windowMs = 15 * 60 * 1000;
const maxAttempts = 8;

export async function signInWithEmail(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== getAuthOrigin()) return new Response(null, { status: 403 });

  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "الإيميل أو كلمة المرور غير صحيحين." }, { status: 400 });

  const { email } = parsed.data;
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  headers.set("content-type", "application/json");
  const authRequest = new Request(request.url, {
    method: "POST",
    headers,
    body: JSON.stringify(parsed.data),
  });
  const key = "palmera:email:" + createHmac("sha256", getAuthSecret()).update(email).digest("hex");

  return getDatabase().transaction(async (tx) => {
    await lockCredentialEmail(tx, email);
    const now = Date.now();
    const [previous] = await tx.select({ count: authRateLimits.count, start: authRateLimits.lastRequest })
      .from(authRateLimits).where(eq(authRateLimits.key, key));
    const currentWindow = previous && now - previous.start < windowMs;
    if (currentWindow && previous.count >= maxAttempts) {
      return Response.json({ message: "محاولات كثيرة. حاول مرة أخرى بعد قليل." }, {
        status: 429,
        headers: { "Retry-After": String(Math.max(1, Math.ceil((previous.start + windowMs - now) / 1000))) },
      });
    }
    const next = { count: currentWindow ? previous.count + 1 : 1, lastRequest: currentWindow ? previous.start : now };
    await tx.insert(authRateLimits).values({ id: randomUUID(), key, ...next })
      .onConflictDoUpdate({ target: authRateLimits.key, set: next });

    const response = await toNextJsHandler(getAuth(tx)).POST(authRequest);
    if (response.ok) {
      await tx.delete(authRateLimits).where(eq(authRateLimits.key, key));
      const [user] = await tx.select({ id: users.id }).from(users).where(eq(users.email, email));
      if (user) await tx.insert(auditLog).values({
        actorId: user.id, action: "account.login", entity: "user", entityId: user.id,
      });
    }
    return response;
  });
}
