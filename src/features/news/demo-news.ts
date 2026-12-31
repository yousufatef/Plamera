export const newsCategories = {
  services: "الخدمات",
  events: "الفعاليات",
  announcements: "إعلانات",
  alerts: "التنبيهات",
} as const;

export type NewsCategory = keyof typeof newsCategories;

export type DemoNews = {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  publishedAt: string;
};

const news: DemoNews[] = [
  {
    id: "community-meeting",
    title: "لقاء مفتوح لمناقشة أولويات الحي",
    summary: "لقاء للسكان لمناقشة مقترحات تحسين المساحات المشتركة وترتيب الأولويات.",
    category: "events",
    publishedAt: "2026-12-22",
  },
  {
    id: "garden-maintenance",
    title: "جدول جديد للعناية بالمساحات الخضراء",
    summary: "تنظيم مواعيد الري والتقليم حول الممرات الرئيسية ومداخل العمارات.",
    category: "services",
    publishedAt: "2026-12-29",
  },
  {
    id: "service-contacts",
    title: "تحديث قائمة التواصل لخدمات الحي",
    summary: "تجميع جهات التواصل الخاصة بالصيانة والنظافة ومواعيد متابعتها.",
    category: "announcements",
    publishedAt: "2026-12-25",
  },
  {
    id: "cleanup-day",
    title: "يوم تطوعي لتنظيف المساحات المشتركة",
    summary: "شارك السكان في تنظيف الممرات وتجهيز أحواض الزراعة بجوار المداخل.",
    category: "events",
    publishedAt: "2026-12-15",
  },
];

export const demoNews = news.toSorted((first, second) =>
  second.publishedAt.localeCompare(first.publishedAt),
);
