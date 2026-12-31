import { projectStatuses, type DemoProject } from "../demo-projects";

export function ProjectCard({ project }: { project: DemoProject }) {
  return (
    <article className="h-full rounded-lg border border-border bg-muted/40 p-5 sm:p-6">
      <span className="inline-block rounded-full bg-muted px-3 py-1 text-sm font-semibold text-primary">
        {projectStatuses[project.status]}
      </span>
      <h3 className="mt-4 text-lg leading-relaxed font-semibold text-primary">{project.title}</h3>
      <p className="mt-2 leading-relaxed text-muted-foreground">{project.summary}</p>
    </article>
  );
}
