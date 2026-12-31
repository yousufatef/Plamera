export const projectStatuses = {
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
} as const;

export type DemoProject = {
  id: string;
  title: string;
  summary: string;
  status: keyof typeof projectStatuses;
};

export const demoProjects: DemoProject[] = [
  {
    id: "walkway-lighting",
    title: "تحسين إضاءة الممرات",
    summary: "تركيب وحدات إضاءة جديدة على الممرات بين العمارات ومداخل الحي.",
    status: "in_progress",
  },
  {
    id: "palm-walk",
    title: "تجديد ممشى النخيل",
    summary: "تسوية أجزاء من الممشى وتجديد أحواض الزراعة على جانبيه.",
    status: "in_progress",
  },
  {
    id: "entrance-signs",
    title: "تحديث لوحات المداخل",
    summary: "تركيب لوحات بأسماء الشوارع وأرقام العمارات عند المداخل الرئيسية.",
    status: "completed",
  },
];
