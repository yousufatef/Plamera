import Link from "next/link";
import type { ReactNode } from "react";

import { SignOutButton } from "@/features/residents/components/sign-out-button";
import { canAccessFinance, canManageAccounts, hasGlobalPermission, hasPermission, requireActor } from "@/lib/permissions";

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const actor = await requireActor();

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-background">
        <nav aria-label="خدمات السكان" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-gutter py-3">
          <Link href="/" className="ui-text-link font-heading">حي بالميرا</Link>
          <Link href="/portal" className="ui-text-link">حسابي</Link>
          {actor.verificationStatus === "verified" && <Link href="/portal/complaints" className="ui-text-link">شكاواي</Link>}
          {actor.verificationStatus === "verified" && <Link href="/portal/finance" className="ui-text-link">المالية</Link>}
          {actor.verificationStatus === "verified" && <Link href="/portal/notifications" className="ui-text-link">الإشعارات</Link>}
          <Link href="/portal/password" className="ui-text-link">كلمة المرور</Link>
          {(hasPermission(actor, "residents.verify") || hasPermission(actor, "complaints.manage") || hasPermission(actor, "news.publish") ||
            hasGlobalPermission(actor, "projects.manage") || canAccessFinance(actor) || canManageAccounts(actor)) &&
            <Link href="/admin" className="ui-text-link">لوحة الشؤون</Link>}
          <div className="ms-auto"><SignOutButton /></div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-gutter py-section">{children}</main>
    </div>
  );
}
