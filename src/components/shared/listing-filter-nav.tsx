import Link from "next/link";

type ListingFilterNavProps = {
  pathname: string;
  queryParam: string;
  ariaLabel: string;
  allLabel: string;
  options: Readonly<Record<string, string>>;
  selected: string | undefined;
};

export function ListingFilterNav({
  pathname,
  queryParam,
  ariaLabel,
  allLabel,
  options,
  selected,
}: ListingFilterNavProps) {
  const filters = [
    { href: pathname, label: allLabel, value: undefined },
    ...Object.entries(options).map(([value, label]) => ({
      href: { pathname, query: { [queryParam]: value } },
      label,
      value,
    })),
  ];

  return (
    <nav aria-label={ariaLabel}>
      <ul className="flex flex-wrap gap-2">
        {filters.map(({ href, label, value }) => (
          <li key={value ?? "all"}>
            <Link
              href={href}
              scroll={false}
              aria-current={value === selected ? "true" : undefined}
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
