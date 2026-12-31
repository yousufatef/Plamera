import type { Metadata } from "next";

export const metadata: Metadata = { title: "المشروعات | حي بالميرا" };

export default function ProjectsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">مشروعات الحي</h1>
      <p className="mt-4 text-lg text-muted-foreground">ستظهر هنا مشروعات حي بالميرا وتحديثاتها.</p>
    </div>
  );
}
