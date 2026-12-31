import { notFound } from "next/navigation";

import { approveResidency } from "@/features/residents/actions";
import { getPendingResidents } from "@/features/residents/queries";
import { hasPermission, requireActor } from "@/lib/permissions";

const labels: Record<string, string> = { owner: "مالك", tenant: "مستأجر", household: "من الأسرة" };

export default async function AdminResidentsPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "residents.verify")) notFound();
  const residents = await getPendingResidents();

  return (
    <>
      <h1 className="text-3xl leading-relaxed font-bold text-primary">طلبات اعتماد السكن</h1>
      <p className="mt-3 text-muted-foreground">اعتمد الطلب بعد مراجعة هوية الساكن وإثبات ارتباطه بالوحدة.</p>
      {residents.length === 0 && <p className="mt-5">لا توجد طلبات في انتظار المراجعة.</p>}
      <ul className="mt-5 space-y-4">
        {residents.map((resident) => (
          <li key={resident.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-background p-5">
            <div>
              <h2 className="font-semibold text-primary">{resident.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{resident.street} · عمارة {resident.building} · وحدة {resident.number}</p>
              {resident.residencyType && <p className="text-sm text-muted-foreground">{labels[resident.residencyType]}</p>}
              {resident.contactPhone && <p className="mt-1 text-sm text-muted-foreground">للتواصل <bdi>{resident.contactPhone}</bdi></p>}
            </div>
            <form action={approveResidency}>
              <input type="hidden" name="personId" value={resident.id} />
              <button type="submit" className="ui-button">اعتماد السكن</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
