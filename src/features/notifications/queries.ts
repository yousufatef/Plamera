import { desc, eq } from "drizzle-orm";

import { getDatabase } from "@/db";
import { notifications } from "@/db/schema/records";
import { requireActor } from "@/lib/permissions";

export async function getOwnNotifications() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return [];
  return getDatabase().select({
    id: notifications.id, title: notifications.title, readAt: notifications.readAt, createdAt: notifications.createdAt,
  }).from(notifications).where(eq(notifications.userId, actor.id)).orderBy(desc(notifications.createdAt)).limit(50);
}
