import { notFound } from "next/navigation";

import { StaffLinkForm, StaffPermissionFields } from "@/features/residents/components/staff-account-forms";
import { manageStaffPermissions } from "@/features/residents/staff-account-actions";
import { getStaffAccounts } from "@/features/residents/staff-account-queries";
import { canManageAccounts, hasGlobalPermission, requireActor } from "@/lib/permissions";

export default async function AdminAccountsPage() {
  const actor = await requireActor();
  if (!canManageAccounts(actor)) notFound();
  const primary = hasGlobalPermission(actor, "admins.manage");
  const accounts = primary ? await getStaffAccounts() : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl leading-relaxed font-bold text-primary">إدارة الحسابات</h1>
        <p className="mt-2 text-muted-foreground">روابط الدعوة والاسترجاع تُشارك يدويًا وتصلح مرة واحدة لمدة ٢٤ ساعة.</p>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <StaffLinkForm purpose="resident_invite" />
        <StaffLinkForm purpose="password_reset" />
        {primary && <StaffLinkForm purpose="admin_invite" />}
      </div>
      {primary && (
        <section aria-labelledby="staff-heading">
          <h2 id="staff-heading" className="text-xl font-semibold text-primary">حسابات فريق الشؤون</h2>
          <ul className="mt-4 space-y-4">
            {accounts.map((account) => (
              <li key={account.id} className="rounded-lg border border-border bg-background p-5">
                <p className="font-semibold text-primary">{account.name}</p>
                <p className="mt-1 text-sm text-muted-foreground"><bdi>{account.email}</bdi>{account.primary && " · المدير الرئيسي"}</p>
                {!account.primary && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-semibold text-primary">إدارة الصلاحيات</summary>
                    <form action={manageStaffPermissions} className="mt-3 space-y-4">
                      <input type="hidden" name="id" value={account.id} />
                      <StaffPermissionFields selected={account.globalPermissions} />
                      {account.scoped && <p className="text-sm text-muted-foreground">الحساب لديه صلاحيات بنطاق محدد تبقى عند تعديل الصلاحيات العامة.</p>}
                      <div className="flex flex-wrap gap-4">
                        <button className="ui-button" name="operation" value="update" type="submit">حفظ الصلاحيات</button>
                        <button className="ui-text-link" name="operation" value="revoke" type="submit">سحب صلاحيات الأدمن</button>
                      </div>
                    </form>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
