import Link from "next/link";

import { RegisterResidentForm } from "@/features/residents/components/account-forms";
import { AuthCard } from "@/features/residents/components/auth-card";

export default function RegisterPage() {
  return (
    <AuthCard title="إنشاء حساب ساكن" description="بعد التسجيل تقدر تقدّم طلب اعتماد السكن للمندوب من حسابك.">
      <RegisterResidentForm />
      <Link className="ui-text-link mt-3" href="/login">عندي حساب بالفعل</Link>
    </AuthCard>
  );
}
