import type { Metadata } from "next";

import { NewsCard } from "@/features/news/components/news-card";
import { demoNews } from "@/features/news/demo-news";

export const metadata: Metadata = { title: "الأخبار | حي بالميرا" };

export default function NewsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">أخبار الحي</h1>
      <p className="mt-4 text-muted-foreground">محتوى تجريبي</p>
      <section aria-labelledby="news-list-heading" className="mt-8">
        <h2 id="news-list-heading" className="sr-only">كل الأخبار</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {demoNews.map((news) => <li key={news.id}><NewsCard news={news} /></li>)}
        </ul>
      </section>
    </div>
  );
}
