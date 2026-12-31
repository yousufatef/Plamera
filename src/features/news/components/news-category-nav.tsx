import Link from "next/link";

import { newsCategories, type NewsCategory } from "../demo-news";

const filters = [
  { href: "/news", label: "كل الأخبار", value: undefined },
  ...Object.entries(newsCategories).map(([value, label]) => ({
    href: { pathname: "/news", query: { category: value } },
    label,
    value,
  })),
];

export function NewsCategoryNav({ category }: { category: NewsCategory | undefined }) {
  return (
    <nav aria-label="فلترة الأخبار حسب الفئة">
      <ul className="flex flex-wrap gap-2">
        {filters.map(({ href, label, value }) => (
          <li key={value ?? "all"}>
            <Link
              href={href}
              scroll={false}
              aria-current={value === category ? "true" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-border px-4 font-semibold text-primary hover:bg-muted aria-[current=true]:border-primary aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
