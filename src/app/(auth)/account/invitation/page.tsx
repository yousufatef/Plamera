import { AccountLinkForm } from "@/features/residents/components/account-forms";
import { AuthCard } from "@/features/residents/components/auth-card";

export default function AcceptInvitationPage() {
  return (
    <AuthCard title="قبول الدعوة" description="أكمل بياناتك واختر كلمة المرور. الدعوة مخصصة لاستخدام واحد.">
      <AccountLinkForm mode="invite" />
    </AuthCard>
  );
}
