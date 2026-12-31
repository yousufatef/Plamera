import Link from "next/link";

import { requestResidency } from "@/features/residents/actions";
import { getResidencyUnits } from "@/features/residents/queries";
import { requireActor } from "@/lib/permissions";

export default async function PortalPage() {
  const actor = await requireActor();

  return (
    <>
      <h1 className="text-3xl leading-relaxed font-bold text-primary">أهلًا، {actor.name}</h1>
      {actor.verificationStatus === "verified" ? (
        <section className="mt-6 max-w-2xl rounded-lg border border-border bg-white/55 p-6">
          <h2 className="text-xl font-semibold text-primary">خدمات السكان</h2>
          <p className="my-4 text-muted-foreground">تم اعتماد سكنك. تقدر تقدّم شكوى وتتابع تحديثاتها.</p>
          <Link href="/portal/complaints" className="ui-button">فتح شكاواي</Link>
        </section>
      ) : (
        <ResidencyForm pending={Boolean(actor.unitId)} currentName={actor.name} currentUnit={actor.unitId} />
      )}
    </>
  );
}

async function ResidencyForm({ pending, currentName, currentUnit }: {
  pending: boolean;
  currentName: string;
  currentUnit: string | null;
}) {
  const availableUnits = await getResidencyUnits();

  return (
    <section className="mt-6 max-w-2xl rounded-lg border border-border bg-white/55 p-6" aria-labelledby="residency-heading">
      <h2 id="residency-heading" className="text-xl font-semibold text-primary">إثبات السكن</h2>
      <p className="mt-3 text-muted-foreground">
        {pending ? "طلبك قيد المراجعة لدى الشؤون. تقدر تعدّل البيانات قبل الاعتماد." :
          "اختر وحدتك عشان الشؤون تراجع طلبك وتفعّل خدمات السكان."}
      </p>
      <form action={requestResidency} className="mt-5 space-y-4">
        <label className="block">الاسم الكامل
          <input className="ui-field mt-1" name="name" autoComplete="name" required minLength={3}
            maxLength={100} defaultValue={pending ? currentName : ""} />
        </label>
        <label className="block">الوحدة
          <select className="ui-field mt-1" name="unitId" defaultValue={currentUnit ?? ""} required>
            <option value="" disabled>اختر الوحدة</option>
            {availableUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>{unit.street} · عمارة {unit.building} · وحدة {unit.number}</option>
            ))}
          </select>
        </label>
        <label className="block">صفة السكن
          <select className="ui-field mt-1" name="residencyType" defaultValue="" required>
            <option value="" disabled>اختر صفتك</option>
            <option value="owner">مالك</option><option value="tenant">مستأجر</option><option value="household">من الأسرة</option>
          </select>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input className="mt-1" type="checkbox" name="privacy" required />
          أوافق على استخدام هذه البيانات للتحقق من السكن وتقديم خدمات الحي.
        </label>
        <button className="ui-button" type="submit">{pending ? "حفظ التعديل" : "إرسال طلب الاعتماد"}</button>
      </form>
    </section>
  );
}
