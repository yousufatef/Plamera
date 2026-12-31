"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog } from "@/db/schema/community";
import { units, users } from "@/db/schema/residents";
import { notifications } from "@/db/schema/records";
import { allowsUnit, hasPermission, requireActor } from "@/lib/permissions";

const residencyForm = z.object({
  name: z.string().trim().min(3).max(100),
  unitId: z.string().trim().min(1).max(100),
  residencyType: z.enum(["owner", "tenant", "household"]),
  privacy: z.literal("on"),
});

export async function requestResidency(form: FormData) {
  const actor = await requireActor();
  if (actor.verificationStatus !== "unverified") return;

  const parsed = residencyForm.safeParse({
    name: form.get("name"), unitId: form.get("unitId"), residencyType: form.get("residencyType"),
    privacy: form.get("privacy"),
  });
  if (!parsed.success) return;

  const { name, unitId, residencyType } = parsed.data;
  await getDatabase().transaction(async (tx) => {
    const [unit] = await tx.select({ id: units.id }).from(units).where(eq(units.id, unitId));
    if (!unit) return;
    const [updated] = await tx.update(users).set({
      name, unitId, residencyType, privacyAcceptedAt: new Date(), updatedAt: new Date(),
    }).where(and(eq(users.id, actor.id), eq(users.verificationStatus, "unverified"))).returning({ id: users.id });
    if (updated) await tx.insert(auditLog).values({
      actorId: actor.id, action: "residency.request", entity: "user", entityId: actor.id,
      after: { unitId, residencyType },
    });
  });
  revalidatePath("/portal");
}

export async function approveResidency(form: FormData) {
  const actor = await requireActor();
  if (!hasPermission(actor, "residents.verify")) return;
  const personId = z.string().min(1).max(160).safeParse(form.get("personId"));
  if (!personId.success || personId.data === actor.id) return;

  await getDatabase().transaction(async (tx) => {
    const [person] = await tx.select().from(users).where(eq(users.id, personId.data)).for("update");
    if (!person?.unitId || !person.privacyAcceptedAt || !person.phoneNumberVerified || person.verificationStatus !== "unverified") return;
    const [unit] = await tx.select().from(units).where(eq(units.id, person.unitId)).for("update");
    if (!unit || !allowsUnit(actor, "residents.verify", unit)) return;

    const [active] = await tx.select({ total: count() }).from(users).where(
      and(eq(users.unitId, unit.id), eq(users.verificationStatus, "verified")),
    );
    if (active.total >= unit.maxAccounts) return;

    await tx.update(users).set({ verificationStatus: "verified", updatedAt: new Date() }).where(eq(users.id, person.id));
    await tx.insert(auditLog).values({
      actorId: actor.id, action: "residency.verify", entity: "user", entityId: person.id,
      before: { verificationStatus: "unverified" }, after: { verificationStatus: "verified" },
    });
    await tx.insert(notifications).values({ userId: person.id, title: "تم اعتماد سكنك، وخدمات السكان متاحة الآن." });
  });
  revalidatePath("/admin/residents");
}
