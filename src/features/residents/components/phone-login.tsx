"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "../auth-client";

function normalizePhone(raw: string) {
  const digits = raw.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632)).replace(/[\s-]/g, "");
  return /^01\d{9}$/.test(digits) ? `+2${digits}` : digits;
}

export function PhoneLogin() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    setBusy(true);

    try {
      if (sentTo) {
        const code = String(data.get("code") ?? "").replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632)).trim();
        const result = await authClient.phoneNumber.verify({ phoneNumber: sentTo, code });
        if (result.error) {
          setError("تعذّر تأكيد الرمز. تأكد من الرمز أو اطلب رمزًا جديدًا.");
          return;
        }
        router.replace("/portal");
        return;
      }

      const normalized = normalizePhone(phone);
      if (!/^\+201[0125]\d{8}$/.test(normalized)) {
        setError("أدخل رقم موبايل مصريًا صالحًا.");
        return;
      }
      const result = await authClient.phoneNumber.sendOtp({ phoneNumber: normalized });
      if (result.error) {
        setError("تعذّر إرسال الرمز الآن. حاول مرة أخرى بعد قليل.");
        return;
      }
      setSentTo(normalized);
    } catch {
      setError("تعذّر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      {sentTo ? (
        <div>
          <label htmlFor="code" className="mb-2 block font-semibold">رمز التحقق</label>
          <input id="code" name="code" autoComplete="one-time-code" inputMode="numeric" dir="ltr"
            className="ui-field" maxLength={6} required />
        </div>
      ) : (
        <div>
          <label htmlFor="phone" className="mb-2 block font-semibold">رقم الموبايل</label>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr"
            className="ui-field" placeholder="01XXXXXXXXX" required value={phone}
            onChange={(event) => setPhone(event.currentTarget.value)} />
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <div className="flex flex-wrap gap-4">
        <button type="submit" className="ui-button" disabled={busy}>
          {busy ? "جارٍ الإرسال…" : sentTo ? "تأكيد الرمز" : "إرسال رمز التحقق"}
        </button>
        {sentTo && (
          <button type="button" className="ui-text-link" disabled={busy}
            onClick={() => { setSentTo(null); setError(""); }}>
            تغيير الرقم أو طلب رمز جديد
          </button>
        )}
      </div>
    </form>
  );
}
