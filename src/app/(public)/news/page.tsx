import type { Metadata } from "next";

export const metadata: Metadata = { title: "الأخبار | حي بالميرا" };

export default function NewsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">أخبار الحي</h1>
      <p className="mt-4 text-lg text-muted-foreground">سيظهر هنا أحدث أخبار حي بالميرا.</p>
    </div>
  );
}
