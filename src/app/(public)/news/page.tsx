import Link from "next/link";
import type { Metadata } from "next";

import { ListingFilterNav } from "@/components/shared/listing-filter-nav";
import { NewsCard } from "@/features/news/components/news-card";
import { newsCategories } from "@/features/news/demo-news";
import { getNewsListing } from "@/features/news/queries";

export const metadata: Metadata = { title: "الأخبار | حي بالميرا" };

const formatCount = new Intl.NumberFormat("ar-EG");

export default async function NewsPage({ searchParams }: PageProps<"/news">) {
  const { category, items } = getNewsListing((await searchParams).category);

  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">أخبار الحي</h1>
      <p className="mt-4 text-muted-foreground">محتوى تجريبي</p>
      <div className="mt-8">
        <ListingFilterNav
          pathname="/news"
          queryParam="category"
          ariaLabel="فلترة الأخبار حسب الفئة"
          allLabel="كل الأخبار"
          options={newsCategories}
          selected={category}
        />
      </div>
      <section aria-labelledby="news-list-heading" className="mt-6">
        <h2 id="news-list-heading" className="sr-only">نتائج الأخبار</h2>
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          عدد النتائج <span className="font-semibold">{formatCount.format(items.length)}</span>
        </p>
        {items.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((news) => (
              <li key={news.id}><NewsCard news={news} /></li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-border bg-muted/40 p-6">
            <p className="text-lg font-semibold text-primary">لا توجد أخبار في هذه الفئة حاليًا.</p>
            <Link href="/news" scroll={false} className="ui-text-link mt-2">
              عرض كل الأخبار
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
