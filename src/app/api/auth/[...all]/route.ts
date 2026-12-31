import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";

export function GET(request: Request) {
  return toNextJsHandler(getAuth()).GET(request);
}

export function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" && new URL(request.url).pathname.includes("/phone-number/")) {
    return Response.json({ message: "خدمة التحقق بالموبايل غير مفعلة." }, { status: 503 });
  }
  return toNextJsHandler(getAuth()).POST(request);
}
