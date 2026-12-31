import { redirect } from "next/navigation";

import { createComplaint, supportComplaint } from "@/features/complaints/actions";
import { getOwnComplaints, getSharedComplaints } from "@/features/complaints/queries";
import { complaintCategories, complaintStatusLabels } from "@/features/complaints/status";
import { requireActor } from "@/lib/permissions";

export default async function ResidentComplaintsPage() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") redirect("/portal");
  const [complaints, shared] = await Promise.all([getOwnComplaints(), getSharedComplaints()]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <section aria-labelledby="new-complaint">
        <h1 id="new-complaint" className="text-3xl font-bold text-primary">تقديم شكوى</h1>
        <form action={createComplaint} className="mt-5 space-y-4 rounded-lg border border-border bg-white/60 p-6">
          <label className="block">الفئة
            <select name="category" className="ui-field mt-1" required>
              {Object.entries(complaintCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block">الموقع
            <input className="ui-field mt-1" name="location" required minLength={3} maxLength={160} placeholder="الشارع أو أقرب عمارة" />
          </label>
          <label className="block">وصف المشكلة
            <textarea className="ui-field mt-1 min-h-28" name="description" required minLength={15} maxLength={1500} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="hideName" /> إخفاء اسمي عن السكان عند عرض الشكوى
          </label>
          <button className="ui-button" type="submit">إرسال الشكوى</button>
        </form>
      </section>
      <section aria-labelledby="my-complaints">
        <h2 id="my-complaints" className="text-2xl font-bold text-primary">شكاواي</h2>
        {complaints.length === 0 && <p className="mt-4 text-muted-foreground">لم تقدّم أي شكاوى بعد.</p>}
        <ul className="mt-5 space-y-4">
          {complaints.map((complaint) => (
            <li key={complaint.id} className="rounded-lg border border-border bg-white/60 p-5">
              <p className="font-semibold text-primary">{complaintStatusLabels[complaint.status]}</p>
              <p className="mt-2">{complaint.description}</p>
              <p className="mt-1 text-sm text-muted-foreground">{complaint.location}</p>
              <p className="mt-3 text-xs break-all text-muted-foreground">رقم المتابعة <bdi>{complaint.trackingNo}</bdi></p>
            </li>
          ))}
        </ul>
      </section>
      {shared.length > 0 && (
        <section className="lg:col-span-2" aria-labelledby="shared-complaints">
          <h2 id="shared-complaints" className="text-2xl font-bold text-primary">الشكاوى المشتركة</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {shared.map((item) => (
              <li key={item.id} className="neighborhood-card rounded-lg border border-border bg-white/60 p-5">
                <p className="font-semibold text-primary">{complaintStatusLabels[item.status]}</p>
                <p className="mt-2">{item.summary}</p>
                <p className="mt-3 text-sm text-muted-foreground">عدد الداعمين {new Intl.NumberFormat("ar-EG").format(item.supporters)}</p>
                {!item.supported && !item.owned && item.status !== "closed" && (
                  <form action={supportComplaint}>
                    <input name="complaintId" type="hidden" value={item.id} />
                    <button type="submit" className="ui-text-link">وأنا كمان</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
