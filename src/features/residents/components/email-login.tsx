"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authClient } from "../auth-client";
import { emailSchema } from "../account-schema";

export function EmailLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = emailSchema.safeParse(data.get("email"));
    const password = data.get("password");
    if (!email.success || typeof password !== "string" || !password) {
      setError("أدخل الإيميل وكلمة المرور.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const result = await authClient.signIn.email({ email: email.data, password });
      if (result.error) {
        setError(result.error.status === 429 ? "محاولات كثيرة. حاول مرة أخرى بعد قليل." :
          "الإيميل أو كلمة المرور غير صحيحين، أو الحساب غير متاح.");
        return;
      }
      router.replace("/portal");
    } catch {
      setError("تعذّر الاتصال بخدمة الدخول. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="mt-6 space-y-4">
      <label className="block font-semibold">الإيميل
        <input required className="ui-field mt-1" name="email" type="email" autoComplete="username" dir="ltr" />
      </label>
      <label className="block font-semibold">كلمة المرور
        <input required className="ui-field mt-1" name="password" type="password" autoComplete="current-password" dir="ltr" />
      </label>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <button className="ui-button" type="submit" disabled={busy}>{busy ? "جارٍ تسجيل الدخول…" : "تسجيل الدخول"}</button>
    </form>
  );
}
