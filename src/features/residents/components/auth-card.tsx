import Link from "next/link";
import type { ReactNode } from "react";

export function AuthCard({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-2xl content-center px-gutter py-section">
      <Link href="/" className="ui-text-link mb-4 w-fit">حي بالميرا</Link>
      <section className="neighborhood-card rounded-lg border border-border bg-white/55 p-6 sm:p-10" aria-labelledby="auth-heading">
        <h1 id="auth-heading" className="text-3xl leading-relaxed font-bold text-primary">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
        {children}
      </section>
    </main>
  );
}
