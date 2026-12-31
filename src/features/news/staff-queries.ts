import { desc, sql } from "drizzle-orm";

import { getDatabase } from "@/db";
import { news } from "@/db/schema/community";
import { hasPermission, requireActor } from "@/lib/permissions";

export async function getStaffNews() {
  const actor = await requireActor();
  if (!hasPermission(actor, "news.publish")) return [];
  return getDatabase().select({
    id: news.id, title: news.title, body: news.body, category: news.category, publishedAt: news.publishedAt,
  }).from(news).orderBy(sql`${news.publishedAt} is null desc`, desc(news.publishedAt), news.id);
}
