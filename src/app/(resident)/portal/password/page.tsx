import { ChangePasswordForm } from "@/features/residents/components/account-forms";
import { requireActor } from "@/lib/permissions";

export default async function ChangePasswordPage() {
  await requireActor();
  return (
    <>
      <h1 className="text-3xl font-bold text-primary">تغيير كلمة المرور</h1>
      <p className="mt-3 text-muted-foreground">بعد الحفظ هتحتاج تسجّل الدخول مرة أخرى على أجهزتك.</p>
      <ChangePasswordForm />
    </>
  );
}
