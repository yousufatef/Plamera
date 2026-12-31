import { redirect } from "next/navigation";

import { formatMoney } from "@/features/finance/money";
import { getResidentFinance } from "@/features/finance/queries";
import { requireActor } from "@/lib/permissions";

export default async function ResidentFinancePage() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") redirect("/portal");
  const { expenses, methods, summaries } = await getResidentFinance();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">المالية ووسائل المساهمة</h1>
      <section aria-labelledby="expenses">
        <h2 id="expenses" className="text-xl font-semibold text-primary">المصروفات المعتمدة</h2>
        {expenses.length === 0 && <p className="mt-3 text-muted-foreground">لا توجد مصروفات منشورة حاليًا.</p>}
        <ul className="mt-4 space-y-3">
          {expenses.map((item) => <li className="rounded-lg border border-border bg-white/55 p-4" key={item.id}>
            <p className="font-semibold">{formatMoney(item.amount)}{item.project ? " · " + item.project : ""}</p>
          </li>)}
        </ul>
      </section>
      <section aria-labelledby="contribution-methods">
        <h2 id="contribution-methods" className="text-xl font-semibold text-primary">وسائل التحويل</h2>
        {methods.length === 0 && <p className="mt-3 text-muted-foreground">لا توجد وسائل تحويل مفعلة حاليًا.</p>}
        <ul className="mt-4 space-y-3">
          {methods.map((method) => <li className="rounded-lg border border-border bg-white/55 p-4" key={method.id}>
            <p className="font-semibold">{method.label}</p><p className="mt-2 whitespace-pre-wrap">{method.details}</p>
          </li>)}
        </ul>
      </section>
      <section aria-labelledby="monthly-matching">
        <h2 id="monthly-matching" className="text-xl font-semibold text-primary">المطابقة الشهرية</h2>
        {summaries.length === 0 && <p className="mt-3 text-muted-foreground">لا يوجد ملخص شهري منشور حاليًا.</p>}
        <ul className="mt-4 space-y-3">
          {summaries.map((item) => <li className="rounded-lg border border-border bg-white/55 p-4" key={item.month}>
            <time dateTime={item.month}>{item.month.slice(0, 7)}</time>
            <p className="mt-2 whitespace-pre-wrap">{item.summary}</p>
          </li>)}
        </ul>
      </section>
    </div>
  );
}
