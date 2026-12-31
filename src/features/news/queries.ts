import { and, desc, eq, lte } from "drizzle-orm";
import { connection } from "next/server";

import { getDatabase } from "@/db";
import { news } from "@/db/schema/community";
import { hasDatabaseUrl } from "@/lib/env";

import { newsCategories, type NewsCategory, type NewsItem } from "./news-data";

function isNewsCategory(value: unknown): value is NewsCategory {
  return typeof value === "string" && Object.hasOwn(newsCategories, value);
}

export async function getNewsListing(requestedCategory: string | string[] | undefined, limit?: number) {
  await connection();
  const category = isNewsCategory(requestedCategory) ? requestedCategory : undefined;
  const items: NewsItem[] = [];
  if (!hasDatabaseUrl()) return { category, items };

  const query = getDatabase().select({
    id: news.id, title: news.title, summary: news.body, category: news.category, publishedAt: news.publishedAt,
  }).from(news).where(and(
    lte(news.publishedAt, new Date()),
    category ? eq(news.category, category) : undefined,
  )).orderBy(desc(news.publishedAt), news.id);

  const rows = await (limit === undefined ? query : query.limit(limit));
  for (const row of rows) {
    if (row.publishedAt && isNewsCategory(row.category)) {
      items.push({ ...row, category: row.category, publishedAt: row.publishedAt.toISOString() });
    }
  }
  return { category, items };
}
