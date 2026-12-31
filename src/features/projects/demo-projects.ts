export const projectStatuses = {
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
  planned: "مخطط له",
} as const;

export type ProjectStatus = keyof typeof projectStatuses;

type DemoContribution = {
  amountInPiastres: bigint;
  status: "approved" | "pending" | "rejected";
};

export type DemoProject = {
  id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  targetInPiastres: bigint;
  contributions: readonly DemoContribution[];
  executionPercent: number;
};

export const demoProjects: DemoProject[] = [
  {
    id: "walkway-lighting",
    title: "تحسين إضاءة الممرات",
    summary: "تركيب وحدات إضاءة جديدة على الممرات بين العمارات ومداخل الحي.",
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
    summary: "تسوية أجزاء من الممشى وتجديد أحواض الزراعة على جانبيه.",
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
    summary: "تركيب لوحات بأسماء الشوارع وأرقام العمارات عند المداخل الرئيسية.",
    status: "completed",
    targetInPiastres: BigInt(1_000_000),
    contributions: [{ amountInPiastres: BigInt(1_040_000), status: "approved" }],
    executionPercent: 100,
  },
];
