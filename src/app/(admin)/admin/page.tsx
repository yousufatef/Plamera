import Link from "next/link";

import { canAccessFinance, canManageAccounts, hasGlobalPermission, hasPermission, requireActor } from "@/lib/permissions";

export default async function AdminPage() {
  const actor = await requireActor();
  return (
    <>
      <h1 className="text-3xl font-bold text-primary">لوحة شؤون السكان</h1>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {canManageAccounts(actor) && (
          <Link href="/admin/accounts" className="neighborhood-card rounded-lg border border-border bg-background p-5 font-semibold text-primary">
            إدارة الحسابات والدعوات
          </Link>
        )}
        {hasPermission(actor, "residents.verify") && (
          <Link href="/admin/residents" className="neighborhood-card rounded-lg border border-border bg-background p-5 font-semibold text-primary">
            مراجعة طلبات اعتماد السكن
          </Link>
        )}
        {hasPermission(actor, "complaints.manage") && (
          <Link href="/admin/complaints" className="neighborhood-card rounded-lg border border-border bg-background p-5 font-semibold text-primary">
            متابعة الشكاوى
          </Link>
        )}
        {hasPermission(actor, "news.publish") && (
          <Link href="/admin/news" className="neighborhood-card rounded-lg border border-border bg-background p-5 font-semibold text-primary">
            إعداد الأخبار ونشرها
          </Link>
        )}
        {canAccessFinance(actor) && (
          <Link href="/admin/finance" className="neighborhood-card rounded-lg border border-border bg-background p-5 font-semibold text-primary">
            إدارة المالية ووسائل التحويل
          </Link>
        )}
        {hasGlobalPermission(actor, "projects.manage") && (
          <Link href="/admin/projects" className="neighborhood-card rounded-lg border border-border bg-background p-5 font-semibold text-primary">
            إدارة المشروعات وتحديثاتها
          </Link>
        )}
      </div>
    </>
  );
}
