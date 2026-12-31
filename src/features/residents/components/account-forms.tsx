"use client";

import { startTransition, useActionState, type FormEvent } from "react";

import { changeAccountPassword, redeemAccountLink, registerResident } from "../account-actions";
import { NewPasswordField, RegistrationFields } from "./password-fields";

export function RegisterResidentForm() {
  const [state, action, pending] = useActionState(registerResident, { error: "" });
  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block font-semibold">الإيميل
        <input name="email" className="ui-field mt-1" type="email" autoComplete="username" maxLength={254} dir="ltr" required />
      </label>
      <RegistrationFields />
      <NewPasswordField />
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <button type="submit" className="ui-button" disabled={pending}>{pending ? "جارٍ التسجيل…" : "إنشاء حساب"}</button>
    </form>
  );
}

export function AccountLinkForm({ mode }: { mode: "invite" | "reset" }) {
  const [state, action, pending] = useActionState(redeemAccountLink, { error: "" });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    data.set("token", token ?? "");
    data.set("mode", mode);
    startTransition(() => action(data));
  }

  return (
    <form method="post" onSubmit={submit} className="mt-6 space-y-4">
      {mode === "invite" && <RegistrationFields />}
      <NewPasswordField />
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <button type="submit" className="ui-button" disabled={pending}>
        {pending ? "جارٍ الحفظ…" : mode === "invite" ? "قبول الدعوة" : "حفظ كلمة المرور"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changeAccountPassword, { error: "" });
  return (
    <form action={action} className="mt-6 max-w-xl space-y-4 rounded-lg border border-border bg-white/55 p-5">
      <label className="block font-semibold">كلمة المرور الحالية
        <input name="currentPassword" className="ui-field mt-1" type="password" autoComplete="current-password" dir="ltr" required />
      </label>
      <NewPasswordField />
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <button type="submit" className="ui-button" disabled={pending}>{pending ? "جارٍ الحفظ…" : "تغيير كلمة المرور"}</button>
    </form>
  );
}
