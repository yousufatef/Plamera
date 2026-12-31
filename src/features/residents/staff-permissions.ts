export const staffPermissionLabels = {
  "residents.manage_accounts": "دعوة السكان واسترجاع حساباتهم",
  "residents.verify": "اعتماد السكن",
  "complaints.manage": "إدارة الشكاوى",
  "news.publish": "نشر الأخبار",
  "projects.manage": "إدارة المشروعات",
  "finance.create": "تسجيل الحركات المالية",
  "finance.approve": "اعتماد الحركات المالية",
  "finance.methods": "إدارة وسائل التحويل",
} as const;

export type DelegatedPermission = keyof typeof staffPermissionLabels;
