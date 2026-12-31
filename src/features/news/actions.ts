"use server";

import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog, news } from "@/db/schema/community";
import { hasPermission, requireActor } from "@/lib/permissions";

import { newsCategories } from "./news-data";

const newsDraft = z.object({
  title: z.string().trim().min(5).max(120),
  body: z.string().trim().min(15).max(3000),
  category: z.enum(Object.keys(newsCategories)),
});

export async function createNewsDraft(form: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "news.publish")) return;
  const parsed = newsDraft.safeParse({
    title: form.get("title"), body: form.get("body"), category: form.get("category"),
  });
  if (!parsed.success) return;

  const id = randomUUID();
  await getDatabase().transaction(async (tx) => {
    await tx.insert(news).values({ id, ...parsed.data });
    await tx.insert(auditLog).values({ actorId: actor.id, action: "news.create_draft", entity: "news", entityId: id });
  });
  revalidatePath("/admin/news");
}

export async function publishNews(form: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "news.publish")) return;
  const id = z.string().min(1).max(100).safeParse(form.get("id"));
  if (!id.success) return;

  await getDatabase().transaction(async (tx) => {
    const publishedAt = new Date();
    const [published] = await tx.update(news).set({ publishedAt, approvedBy: actor.id })
      .where(and(eq(news.id, id.data), isNull(news.publishedAt))).returning({ id: news.id });
    if (published) await tx.insert(auditLog).values({
      actorId: actor.id, action: "news.publish", entity: "news", entityId: published.id,
      after: { publishedAt: publishedAt.toISOString() },
    });
  });
  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
}
