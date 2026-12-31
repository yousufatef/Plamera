import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { PhoneLogin } from "@/features/residents/components/phone-login";
import { getActor } from "@/lib/permissions";

export default async function LoginPage() {
  await connection();
  if (await getActor()) redirect("/portal");
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-2xl content-center px-gutter py-section">
      <Link href="/" className="ui-text-link mb-4 w-fit">حي بالميرا</Link>
      <section className="rounded-lg border border-border bg-white/55 p-6 sm:p-10" aria-labelledby="login-heading">
        <h1 id="login-heading" className="text-3xl leading-relaxed font-bold text-primary">الدخول برقم الموبايل</h1>
        <p className="mt-2 text-muted-foreground">أكد رقمك للمتابعة إلى خدمات السكان.</p>
        <PhoneLogin />
      </section>
    </main>
  );
}
