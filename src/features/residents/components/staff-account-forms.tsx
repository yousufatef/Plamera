"use client";

import { useActionState } from "react";

import { issueAccountLink } from "../staff-account-actions";
import { staffPermissionLabels } from "../staff-permissions";

const expiryFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo",
});

export function StaffPermissionFields({ selected = [] }: { selected?: string[] }) {
  return (
    <fieldset className="grid gap-2 sm:grid-cols-2">
      <legend className="mb-2 font-semibold">الصلاحيات العامة</legend>
      {Object.entries(staffPermissionLabels).map(([permission, label]) => (
        <label key={permission} className="flex items-start gap-2 text-sm">
          <input className="mt-1" type="checkbox" name="permissions" value={permission} defaultChecked={selected.includes(permission)} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

const actions = {
  resident_invite: "إصدار دعوة ساكن",
  admin_invite: "إصدار دعوة أدمن",
  password_reset: "إصدار رابط استرجاع",
} as const;

export function StaffLinkForm({ purpose }: { purpose: keyof typeof actions }) {
  const [state, action, pending] = useActionState(issueAccountLink, {});

  return (
    <form action={action} className="space-y-4 rounded-lg border border-border bg-background p-5">
      <input name="purpose" type="hidden" value={purpose} />
      <h2 className="text-lg font-semibold text-primary">{actions[purpose]}</h2>
      <label className="block">إيميل الحساب
        <input className="ui-field mt-1" name="email" type="email" required dir="ltr" maxLength={254} />
      </label>
      {purpose === "admin_invite" && <StaffPermissionFields />}
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      {state.url && (
        <div className="rounded-lg bg-muted/50 p-3">
          <label className="block text-sm">انسخ الرابط وشاركه مع الشخص المعني فقط
            <input className="ui-field mt-2" dir="ltr" value={state.url} readOnly
              onFocus={(event) => event.currentTarget.select()} />
          </label>
          {state.expiresAt && <p className="mt-2 text-sm text-muted-foreground">ينتهي {expiryFormatter.format(new Date(state.expiresAt))} بتوقيت القاهرة.</p>}
        </div>
      )}
      <button className="ui-button" type="submit" disabled={pending}>{pending ? "جارٍ إنشاء الرابط…" : actions[purpose]}</button>
    </form>
  );
}
