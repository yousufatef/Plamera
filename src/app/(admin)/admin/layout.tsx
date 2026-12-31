import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { SignOutButton } from "@/features/residents/components/sign-out-button";
import { canAccessFinance, canManageAccounts, hasGlobalPermission, hasPermission, requireActor } from "@/lib/permissions";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const actor = await requireActor();
  const canVerify = hasPermission(actor, "residents.verify");
  const canManage = hasPermission(actor, "complaints.manage");
  const canPublish = hasPermission(actor, "news.publish");
  const canFinance = canAccessFinance(actor);
  const canProjects = hasGlobalPermission(actor, "projects.manage");
  const canAccounts = canManageAccounts(actor);
  if (!canVerify && !canManage && !canPublish && !canFinance && !canProjects && !canAccounts) notFound();

  return (
    <div className="min-h-dvh bg-muted/30">
      <header className="border-b border-border bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-gutter py-4">
          <Link href="/admin" className="inline-flex min-h-11 items-center font-heading font-bold focus-visible:outline-primary-foreground">لوحة شؤون السكان</Link>
          <Link href="/" className="ms-auto inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-primary-foreground">الموقع العام</Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-gutter py-8 md:grid-cols-[12rem_1fr]">
        <nav aria-label="لوحة الشؤون" className="flex h-fit flex-wrap gap-x-5 rounded-lg border border-border bg-background p-4 md:flex-col">
          <Link href="/admin" className="ui-text-link">نظرة عامة</Link>
          {canVerify && <Link href="/admin/residents" className="ui-text-link">طلبات اعتماد السكن</Link>}
          {canManage && <Link href="/admin/complaints" className="ui-text-link">الشكاوى</Link>}
          {canPublish && <Link href="/admin/news" className="ui-text-link">الأخبار</Link>}
          {canProjects && <Link href="/admin/projects" className="ui-text-link">المشروعات</Link>}
          {canFinance && <Link href="/admin/finance" className="ui-text-link">المالية</Link>}
          {canAccounts && <Link href="/admin/accounts" className="ui-text-link">إدارة الحسابات</Link>}
          <Link href="/portal/password" className="ui-text-link">كلمة المرور</Link>
          <SignOutButton />
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
