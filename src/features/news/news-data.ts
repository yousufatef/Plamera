export const newsCategories = {
  services: "الخدمات",
  events: "الفعاليات",
  announcements: "إعلانات",
  alerts: "التنبيهات",
} as const;

export type NewsCategory = keyof typeof newsCategories;

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  publishedAt: string;
};

export const developmentNews: NewsItem[] = [
  {
    id: "community-meeting",
    title: "لقاء مفتوح لمناقشة أولويات الحي",
    summary: "اللقاء في قاعة الشؤون يوم السبت الساعة السادسة مساءً. هنراجع مقترحات إضاءة الممرات وأماكن الجلوس ونرتّب الأولويات.",
    category: "events",
    publishedAt: "2026-12-22",
  },
  {
    id: "garden-maintenance",
    title: "جدول جديد للعناية بالمساحات الخضراء",
    summary: "يبدأ الري صباح الأحد والأربعاء من السادسة إلى الثامنة. التقليم يبدأ من مدخل شارع النخيل ويتحرك ناحية الحديقة.",
    category: "services",
    publishedAt: "2026-12-29",
  },
  {
    id: "service-contacts",
    title: "تحديث قائمة التواصل لخدمات الحي",
    summary: "طلبات الإنارة والمياه تُسجّل من شكاواي. اكتب أقرب عمارة ونقطة واضحة في الشارع عشان فريق الصيانة يوصل للموقع.",
    category: "announcements",
    publishedAt: "2026-12-25",
  },
  {
    id: "cleanup-day",
    title: "يوم تطوعي لتنظيف المساحات المشتركة",
    summary: "بدأ المتطوعون من المدخل الرئيسي، ونظّفوا الممر حول الحديقة وجهّزوا أحواض الزراعة بجوار العمارات.",
    category: "events",
    publishedAt: "2026-12-15",
  },
];

