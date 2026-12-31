import { notFound } from "next/navigation";

import {
  createReversal, createTransaction, publishReconciliation, reviewTransaction, savePaymentMethod, togglePaymentMethod,
} from "@/features/finance/actions";
import { formatMoney } from "@/features/finance/money";
import { getStaffFinance } from "@/features/finance/queries";
import { canAccessFinance, hasGlobalPermission, requireActor } from "@/lib/permissions";

const transactionTypes = { contribution: "مساهمة", expense: "مصروف" };
const statuses = { pending: "بانتظار الاعتماد", approved: "معتمدة", rejected: "مرفوضة" };

export default async function AdminFinancePage() {
  const actor = await requireActor();
  if (!canAccessFinance(actor)) notFound();
  const { entries, availableProjects, methods } = await getStaffFinance();
  const canCreate = hasGlobalPermission(actor, "finance.create");
  const canApprove = hasGlobalPermission(actor, "finance.approve");
  const canManageMethods = hasGlobalPermission(actor, "finance.methods");

  return (
    <div className="space-y-8">
      <h1 className="text-3xl leading-relaxed font-bold text-primary">إدارة المالية</h1>
      {canCreate && (
        <section aria-labelledby="new-entry" className="rounded-lg border border-border bg-background p-5">
          <h2 id="new-entry" className="text-xl font-semibold text-primary">تسجيل حركة</h2>
          <form action={createTransaction} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label>النوع
              <select className="ui-field mt-1" name="type"><option value="contribution">مساهمة</option><option value="expense">مصروف</option></select>
            </label>
            <label>المبلغ بالجنيه
              <input className="ui-field mt-1" name="amount" dir="ltr" inputMode="decimal" placeholder="1500.00" required />
            </label>
            <label>المشروع
              <select className="ui-field mt-1" name="projectId">
                <option value="">حركة عامة</option>
                {availableProjects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
            </label>
            <label>بيان الحركة
              <input className="ui-field mt-1" name="reason" minLength={3} maxLength={300} required />
            </label>
            <div><button type="submit" className="ui-button">حفظ للمراجعة</button></div>
          </form>
        </section>
      )}
      <section aria-labelledby="ledger">
        <h2 id="ledger" className="text-xl font-semibold text-primary">سجل الحركات</h2>
        {entries.length === 0 && <p className="mt-3 text-muted-foreground">لا توجد حركات.</p>}
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-lg border border-border bg-background p-5">
              <p className="font-semibold text-primary">{transactionTypes[entry.type]} · {formatMoney(entry.amount)}</p>
              <p className="mt-2 text-sm text-muted-foreground">{statuses[entry.status]}{entry.project ? " · " + entry.project : ""}</p>
              {entry.reason && <p className="mt-2">{entry.reason}</p>}
              {canApprove && entry.status === "pending" && entry.createdBy !== actor.id && (
                <form action={reviewTransaction} className="mt-4 flex flex-wrap gap-4">
                  <input type="hidden" name="id" value={entry.id} />
                  <button type="submit" className="ui-button" name="status" value="approved">اعتماد</button>
                  <button type="submit" className="ui-text-link" name="status" value="rejected">رفض</button>
                </form>
              )}
              {canCreate && entry.status === "approved" && entry.amount > BigInt(0) && (
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold text-primary">طلب قيد عكسي</summary>
                  <form action={createReversal} className="mt-3 space-y-3">
                    <input type="hidden" name="id" value={entry.id} />
                    <label className="block">سبب التصحيح
                      <input className="ui-field mt-1" name="reason" minLength={5} maxLength={300} required />
                    </label>
                    <button type="submit" className="ui-button">إرسال للمراجعة</button>
                  </form>
                </details>
              )}
            </li>
          ))}
        </ul>
      </section>
      {canApprove && (
        <section aria-labelledby="monthly-summary" className="rounded-lg border border-border bg-background p-5">
          <h2 id="monthly-summary" className="text-xl font-semibold text-primary">نشر المطابقة الشهرية</h2>
          <form action={publishReconciliation} className="mt-4 space-y-4">
            <label className="block">الشهر<input name="month" type="month" className="ui-field mt-1" required /></label>
            <label className="block">الملخص للسكان
              <textarea name="summary" className="ui-field mt-1 min-h-24" minLength={15} maxLength={2000} required />
            </label>
            <button type="submit" className="ui-button">نشر الملخص</button>
          </form>
        </section>
      )}
      {canManageMethods && (
        <section aria-labelledby="payment-methods" className="rounded-lg border border-border bg-background p-5">
          <h2 id="payment-methods" className="text-xl font-semibold text-primary">وسائل التحويل</h2>
          <form action={savePaymentMethod} className="mt-4 space-y-4">
            <label className="block">النوع<input name="type" className="ui-field mt-1" minLength={2} maxLength={40} required /></label>
            <label className="block">الاسم<input name="label" className="ui-field mt-1" minLength={3} maxLength={100} required /></label>
            <label className="block">التفاصيل للسكان
              <textarea name="details" className="ui-field mt-1" minLength={3} maxLength={400} required />
            </label>
            <button type="submit" className="ui-button">إضافة وسيلة غير مفعلة</button>
          </form>
          <ul className="mt-4 divide-y divide-border">
            {methods.map((method) => (
              <li key={method.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>{method.label} · {method.active ? "مفعلة" : "غير مفعلة"}</span>
                <form action={togglePaymentMethod}>
                  <input type="hidden" name="id" value={method.id} />
                  <button type="submit" name="active" value={String(!method.active)} className="ui-text-link">
                    {method.active ? "إيقاف" : "تفعيل"}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
