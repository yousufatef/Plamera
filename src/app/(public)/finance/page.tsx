import { formatMoney } from "@/features/finance/money";
import { getPublicFinance } from "@/features/finance/queries";

export default async function PublicFinancePage() {
  const totals = await getPublicFinance();

  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">الملخص المالي</h1>
      <p className="mt-4 text-muted-foreground">إجمالي المساهمات والمصروفات المعتمدة لحي بالميرا.</p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="neighborhood-card rounded-lg border border-border bg-white/55 p-6">
          <dt className="text-muted-foreground">المساهمات</dt>
          <dd className="mt-2 text-2xl font-semibold text-primary">{formatMoney(totals.contribution)}</dd>
        </div>
        <div className="neighborhood-card rounded-lg border border-border bg-white/55 p-6">
          <dt className="text-muted-foreground">المصروفات</dt>
          <dd className="mt-2 text-2xl font-semibold text-primary">{formatMoney(totals.expense)}</dd>
        </div>
      </dl>
    </div>
  );
}
