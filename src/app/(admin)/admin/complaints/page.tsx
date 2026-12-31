import { notFound } from "next/navigation";

import { advanceComplaint, shareComplaintSummary } from "@/features/complaints/actions";
import { getStaffComplaints } from "@/features/complaints/queries";
import { complaintStatusLabels, nextComplaintStatus } from "@/features/complaints/status";
import { hasPermission, requireActor } from "@/lib/permissions";

export default async function AdminComplaintsPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "complaints.manage")) notFound();
  const complaints = await getStaffComplaints();

  return (
    <>
      <h1 className="text-3xl font-bold text-primary">إدارة الشكاوى</h1>
      {complaints.length === 0 && <p className="mt-5 text-muted-foreground">لا توجد شكاوى ضمن نطاق صلاحياتك.</p>}
      <ul className="mt-5 space-y-4">
        {complaints.map((complaint) => {
          const next = nextComplaintStatus[complaint.status];
          return (
            <li key={complaint.id} className="rounded-lg border border-border bg-background p-5">
              <p className="font-semibold text-primary">{complaintStatusLabels[complaint.status]}</p>
              <p className="mt-2">{complaint.description}</p>
              <p className="mt-2 text-sm text-muted-foreground">{complaint.location}</p>
              {next && (
                <form action={advanceComplaint} className="mt-4">
                  <input type="hidden" name="complaintId" value={complaint.id} />
                  <input type="hidden" name="expectedStatus" value={complaint.status} />
                  <button type="submit" className="ui-button">نقل إلى «{complaintStatusLabels[next]}»</button>
                </form>
              )}
              <form action={shareComplaintSummary} className="mt-4">
                <input type="hidden" name="complaintId" value={complaint.id} />
                <label className="block text-sm">ملخص للسكان بدون اسم أو بيانات شخصية
                  <textarea name="summary" defaultValue={complaint.publicSummary ?? ""} maxLength={600}
                    className="ui-field mt-1 min-h-20" placeholder="اتركه فارغًا لإخفاء الشكوى من قائمة السكان" />
                </label>
                <button type="submit" className="ui-text-link">حفظ الملخص</button>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}
