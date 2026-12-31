"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog, projects } from "@/db/schema/community";
import { projectUpdates } from "@/db/schema/records";
import { hasGlobalPermission, requireActor } from "@/lib/permissions";

export async function updateProject(form: FormData) {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "projects.manage")) return;
  const parsed = z.object({
    id: z.string().min(1).max(100),
    progress: z.coerce.number().int().min(0).max(100),
    status: z.enum(["planned", "in_progress", "completed"]),
    update: z.string().trim().min(10).max(1000),
  }).safeParse({ id: form.get("id"), progress: form.get("progress"), status: form.get("status"), update: form.get("update") });
  if (!parsed.success) return;
  const { id, progress, status, update } = parsed.data;

  await getDatabase().transaction(async (tx) => {
    const [current] = await tx.select({ progress: projects.executionPercent, status: projects.status })
      .from(projects).where(eq(projects.id, id)).for("update");
    if (!current) return;
    await tx.update(projects).set({ executionPercent: progress, status }).where(eq(projects.id, id));
    await tx.insert(projectUpdates).values({ projectId: id, body: update, createdBy: actor.id });
    await tx.insert(auditLog).values({
      actorId: actor.id, action: "project.publish_update", entity: "project", entityId: id,
      before: current, after: { progress, status },
    });
  });
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");
}
