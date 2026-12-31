import type { Metadata } from "next";

import { ProjectCard } from "@/features/projects/components/project-card";
import { demoProjects } from "@/features/projects/demo-projects";

export const metadata: Metadata = { title: "المشروعات | حي بالميرا" };

export default function ProjectsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-gutter py-section">
      <h1 className="text-4xl font-bold text-primary">مشروعات الحي</h1>
      <p className="mt-4 text-muted-foreground">محتوى تجريبي</p>
      <section aria-labelledby="project-list-heading" className="mt-8">
        <h2 id="project-list-heading" className="sr-only">كل المشروعات</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {demoProjects.map((project) => <li key={project.id}><ProjectCard project={project} /></li>)}
        </ul>
      </section>
    </div>
  );
}
