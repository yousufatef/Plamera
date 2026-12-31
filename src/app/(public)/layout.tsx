import Link from "next/link";
import type { ReactNode } from "react";

import { PublicHeader } from "@/components/shared/public-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:start-gutter focus:top-2 focus:z-20 focus:rounded-lg focus:bg-background focus:p-3"
        href="#main-content"
      >
        انتقل إلى المحتوى
      </a>
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="grid flex-1">
        {children}
      </main>
      <footer className="border-t border-border bg-muted/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-gutter py-4">
          <Link href="/" className="ui-text-link">
            حي بالميرا
          </Link>
          <p className="text-sm text-muted-foreground">أخبار الحي ومشروعاته</p>
        </div>
      </footer>
    </div>
  );
}
