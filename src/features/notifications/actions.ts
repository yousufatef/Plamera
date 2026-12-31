"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { notifications } from "@/db/schema/records";
import { requireActor } from "@/lib/permissions";

export async function markNotificationRead(form: FormData) {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") return;
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  await getDatabase().update(notifications).set({ readAt: new Date() }).where(and(
    eq(notifications.id, id.data), eq(notifications.userId, actor.id), isNull(notifications.readAt),
  ));
  revalidatePath("/portal/notifications");
}
