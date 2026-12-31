export const projectStatuses = {
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
  planned: "مخطط له",
} as const;

export type ProjectStatus = keyof typeof projectStatuses;

type DevelopmentContribution = {
  amountInPiastres: bigint;
  status: "approved" | "pending" | "rejected";
};

type DevelopmentProject = {
  id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  targetInPiastres: bigint;
  contributions: readonly DevelopmentContribution[];
  executionPercent: number;
};

export type ProjectSummary = Omit<DevelopmentProject, "contributions"> & {
  fundedInPiastres: bigint;
  latestUpdate: string | null;
};

export const developmentProjects: DevelopmentProject[] = [
  {
    id: "walkway-lighting",
    title: "تحسين إضاءة الممرات",
    summary: "استبدال ١٢ وحدة إنارة على ممشى العمارات وتركيب مؤقّتات تشغيل. انتهت مراجعة التوصيلات في الممر الشمالي.",
    status: "in_progress",
    targetInPiastres: BigInt(3_000_000),
    contributions: [
      { amountInPiastres: BigInt(1_200_000), status: "approved" },
      { amountInPiastres: BigInt(1_050_000), status: "approved" },
      { amountInPiastres: BigInt(350_000), status: "pending" },
    ],
    executionPercent: 45,
  },
  {
    id: "palm-walk",
    title: "تجديد ممشى النخيل",
    summary: "تسوية الرصيف عند مدخل شارع النخيل وتجديد أحواض الزراعة. تبدأ الأعمال قرب الحديقة مع إبقاء ممر للمشاة.",
    status: "in_progress",
    targetInPiastres: BigInt(4_200_000),
    contributions: [
      { amountInPiastres: BigInt(1_323_000), status: "approved" },
      { amountInPiastres: BigInt(525_000), status: "rejected" },
    ],
    executionPercent: 15,
  },
  {
    id: "entrance-signs",
    title: "تحديث لوحات المداخل",
    summary: "تم تركيب لوحات بأسماء الشوارع وأرقام العمارات في المدخل الرئيسي ومدخل الحديقة لتسهيل الوصول.",
    status: "completed",
    targetInPiastres: BigInt(1_000_000),
    contributions: [{ amountInPiastres: BigInt(1_040_000), status: "approved" }],
    executionPercent: 100,
  },
];
