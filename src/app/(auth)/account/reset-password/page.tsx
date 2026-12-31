import { AccountLinkForm } from "@/features/residents/components/account-forms";
import { AuthCard } from "@/features/residents/components/auth-card";

export default function ResetPasswordPage() {
  return (
    <AuthCard title="استرجاع كلمة المرور" description="اختر كلمة مرور جديدة للحساب. الجلسات الحالية هتتنهي بعد الحفظ.">
      <AccountLinkForm mode="reset" />
    </AuthCard>
  );
}
