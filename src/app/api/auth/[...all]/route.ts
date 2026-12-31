import { toNextJsHandler } from "better-auth/next-js";

import { signInWithEmail } from "@/features/residents/sign-in";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";

export function GET(request: Request) {
  if (new URL(request.url).pathname !== "/api/auth/get-session") return new Response(null, { status: 404 });
  return toNextJsHandler(getAuth()).GET(request);
}

export function POST(request: Request) {
  const path = new URL(request.url).pathname;
  if (path === "/api/auth/sign-in/email") return signInWithEmail(request);
  if (path === "/api/auth/sign-out") return toNextJsHandler(getAuth()).POST(request);
  return new Response(null, { status: 404 });
}
