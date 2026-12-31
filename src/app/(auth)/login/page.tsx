import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { AuthCard } from "@/features/residents/components/auth-card";
import { EmailLogin } from "@/features/residents/components/email-login";
import { getActor } from "@/lib/permissions";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  await connection();
  if (await getActor()) redirect("/portal");
  const { notice } = await searchParams;
  return (
    <AuthCard title="تسجيل الدخول" description="ادخل بإيميلك وكلمة المرور لمتابعة حسابك في حي بالميرا.">
      {(notice === "registered" || notice === "password") && (
        <p role="status" className="mt-4 rounded-lg bg-muted/60 p-3 text-primary">
          {notice === "registered" ? "تم إعداد الحساب. سجّل الدخول للمتابعة." : "تم تغيير كلمة المرور وإلغاء الجلسات السابقة. سجّل الدخول مرة أخرى."}
        </p>
      )}
      <EmailLogin />
      <Link className="ui-text-link mt-3" href="/register">إنشاء حساب ساكن</Link>
      <p className="mt-2 text-sm text-muted-foreground">لو نسيت كلمة المرور، تواصل مع الشؤون لاستلام رابط استرجاع.</p>
    </AuthCard>
  );
}
