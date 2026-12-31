import Link from "next/link";
import type { Metadata } from "next";

import { ListingFilterNav } from "@/components/shared/listing-filter-nav";
import { ProjectCard } from "@/features/projects/components/project-card";
import { projectStatuses } from "@/features/projects/demo-projects";
import { getProjectListing } from "@/features/projects/queries";

export const metadata: Metadata = { title: "المشروعات | حي بالميرا" };

const formatCount = new Intl.NumberFormat("ar-EG");

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const { status, items } = getProjectListing((await searchParams).status);

  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">مشروعات الحي</h1>
      <p className="mt-4 text-muted-foreground">محتوى تجريبي</p>
      <div className="mt-8">
        <ListingFilterNav
          pathname="/projects"
          queryParam="status"
          ariaLabel="فلترة المشروعات حسب الحالة"
          allLabel="كل المشروعات"
          options={projectStatuses}
          selected={status}
        />
      </div>
      <section aria-labelledby="project-list-heading" className="mt-6">
        <h2 id="project-list-heading" className="sr-only">نتائج المشروعات</h2>
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          عدد النتائج <span className="font-semibold">{formatCount.format(items.length)}</span>
        </p>
        {items.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((project) => (
              <li key={project.id}><ProjectCard project={project} /></li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-border bg-muted/40 p-6">
            <p className="text-lg font-semibold text-primary">لا توجد مشروعات بهذه الحالة حاليًا.</p>
            <Link href="/projects" scroll={false} className="ui-text-link mt-2">
              عرض كل المشروعات
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
