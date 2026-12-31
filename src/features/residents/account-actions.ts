"use server";

import { verifyPassword } from "better-auth/crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDatabase } from "@/db";
import { auditLog } from "@/db/schema/community";
import { sessions } from "@/db/schema/residents";
import { requireActor } from "@/lib/permissions";

import { consumeAccountLink, hasPendingInvitation, revokeResetLinks, tokenPattern } from "./access-links";
import { emailSchema, MAX_PASSWORD_LENGTH, passwordSchema, registrationDetailsSchema } from "./account-schema";
import { createCredentialUser, endSessions, getCurrentCredential, hashPassword, lockCredentialEmail, savePassword } from "./credentials";

type Result = { error: string };

const invalidDetails = "راجع البيانات والموافقة، واستخدم كلمة مرور من ١٢ حرفًا على الأقل.";

function registrationDetails(form: FormData) {
  return registrationDetailsSchema.safeParse({
    name: form.get("name"), contactPhone: form.get("contactPhone"), password: form.get("password"),
    privacy: form.get("privacy"),
  });
}

export async function registerResident(_previous: Result, form: FormData): Promise<Result> {
  const email = emailSchema.safeParse(form.get("email"));
  const details = registrationDetails(form);
  if (!email.success || !details.success) return { error: invalidDetails };

  const created = await getDatabase().transaction(async (tx) => {
    await lockCredentialEmail(tx, email.data);
    if (await hasPendingInvitation(tx, email.data)) return false;
    const userId = await createCredentialUser(tx, {
      ...details.data, email: email.data, passwordHash: await hashPassword(details.data.password),
    });
    if (!userId) return false;
    await tx.insert(auditLog).values({
      actorId: userId, action: "account.register", entity: "user", entityId: userId,
    });
    return true;
  });
  if (!created) return { error: "تعذّر إنشاء الحساب بهذا الإيميل. لو عندك دعوة، استخدم رابطها، أو تواصل مع الشؤون." };
  redirect("/login?notice=registered");
}

export async function redeemAccountLink(_previous: Result, form: FormData): Promise<Result> {
  const token = z.string().regex(tokenPattern).safeParse(form.get("token"));
  const mode = z.enum(["invite", "reset"]).safeParse(form.get("mode"));
  const password = passwordSchema.safeParse(form.get("password"));
  if (!token.success || !mode.success) return { error: "الرابط غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا من الشؤون." };
  if (!password.success) return { error: "استخدم كلمة مرور من ١٢ حرفًا على الأقل." };

  let name = "";
  let contactPhone = "";
  if (mode.data === "invite") {
    const details = registrationDetails(form);
    if (!details.success) return { error: invalidDetails };
    ({ name, contactPhone } = details.data);
  }

  const accepted = await consumeAccountLink({ token: token.data, mode: mode.data, name, contactPhone, password: password.data });
  if (!accepted) return { error: "الرابط غير صالح أو مستخدم أو انتهت صلاحيته. اطلب رابطًا جديدًا من الشؤون." };
  redirect(mode.data === "invite" ? "/login?notice=registered" : "/login?notice=password");
}

export async function changeAccountPassword(_previous: Result, form: FormData): Promise<Result> {
  const actor = await requireActor();
  const oldPassword = z.string().min(1).max(MAX_PASSWORD_LENGTH).safeParse(form.get("currentPassword"));
  const newPassword = passwordSchema.safeParse(form.get("password"));
  if (!oldPassword.success || !newPassword.success) return { error: invalidDetails };
  const changed = await getDatabase().transaction(async (tx) => {
    await lockCredentialEmail(tx, actor.email);
    const [session] = await tx.select({ id: sessions.id }).from(sessions).where(and(
      eq(sessions.id, actor.sessionId), eq(sessions.userId, actor.id), gt(sessions.expiresAt, sql`clock_timestamp()`),
    ));
    if (!session) return false;
    const existing = await getCurrentCredential(tx, actor.id);
    if (!existing || !await verifyPassword({ hash: existing, password: oldPassword.data })) return false;
    await savePassword(tx, actor.id, await hashPassword(newPassword.data));
    await revokeResetLinks(tx, actor.id);
    await endSessions(tx, actor.id);
    await tx.insert(auditLog).values({
      actorId: actor.id, action: "account.password.change", entity: "user", entityId: actor.id,
    });
    return true;
  });
  if (!changed) return { error: "تعذّر تغيير كلمة المرور. تأكد من كلمة المرور الحالية وحالة جلستك." };
  redirect("/login?notice=password");
}
