export const complaintCategories = {
  services: "المرافق والصيانة",
  cleanliness: "النظافة",
  safety: "السلامة",
  other: "أخرى",
} as const;

export const complaintStatusLabels = {
  submitted: "مقدّمة",
  under_review: "قيد المراجعة",
  in_progress: "قيد التنفيذ",
  resolved: "تم الحل",
  closed: "مغلقة",
} as const;

export const nextComplaintStatus = {
  submitted: "under_review",
  under_review: "in_progress",
  in_progress: "resolved",
  resolved: "closed",
  closed: null,
} as const;
