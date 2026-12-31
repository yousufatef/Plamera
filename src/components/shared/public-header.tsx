"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const navigation = [
  { href: "/", label: "الرئيسية" },
  { href: "/news", label: "الأخبار" },
  { href: "/projects", label: "المشروعات" },
  { href: "/finance", label: "المالية" },
  { href: "/portal", label: "حسابي" },
] as const;

export function PublicHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuOpen = openPath === pathname;

  function closeMenu() {
    setOpenPath(null);
    if (menuOpen) menuButton.current?.focus();
  }

  return (
    <header
      className="sticky top-0 z-10 border-b border-border/70 bg-background/95 backdrop-blur-md"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) closeMenu();
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 px-gutter py-3 md:flex-nowrap md:py-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-heading text-lg font-bold text-primary"
          onNavigate={closeMenu}
        >
          حي بالميرا
        </Link>
        <button
          ref={menuButton}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 font-semibold text-primary hover:bg-muted md:hidden"
          onClick={() => setOpenPath(menuOpen ? null : pathname)}
        >
          <span aria-hidden="true" className="text-lg leading-none">
            {menuOpen ? "×" : "☰"}
          </span>
          القائمة
        </button>
        <nav
          id="public-navigation"
          aria-label="التنقل الرئيسي"
          className={`${menuOpen ? "block" : "hidden"} basis-full border-t border-border pt-2 mt-2 md:mt-0 md:block md:basis-auto md:border-0 md:pt-0`}
        >
          <ul className="flex flex-col gap-1 md:flex-row">
            {navigation.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onNavigate={closeMenu}
                  className="flex min-h-11 items-center rounded-lg px-4 font-semibold text-primary hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:underline aria-[current=page]:underline-offset-4"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
