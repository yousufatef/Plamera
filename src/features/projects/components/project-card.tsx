import { projectStatuses, type ProjectSummary } from "../project-data";
import { getFundingPercent } from "../queries";

const percentFormatter = new Intl.NumberFormat("ar-EG", {
  style: "percent",
  maximumFractionDigits: 1,
});

function ProjectProgress({ label, value, fillClass }: { label: string; value: number; fillClass: string }) {
  const displayValue = percentFormatter.format(value / 100);
  const barValue = Math.min(100, Math.max(0, value));

  return (
    <div>
      <div className="mb-2 flex flex-wrap justify-between gap-x-3 text-sm font-semibold">
        <span>{label}</span>
        <span className="tabular-nums">{displayValue}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={barValue}
        aria-valuetext={displayValue}
        className="h-2 rounded-full bg-muted"
      >
        <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${barValue}%` }} />
      </div>
    </div>
  );
}

export function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <article className="neighborhood-card flex h-full flex-col rounded-lg border border-border bg-muted/35 p-5 sm:p-6">
      <span className="self-start rounded-full bg-muted px-3 py-1 text-sm font-semibold text-primary">
        {projectStatuses[project.status]}
      </span>
      <h3 className="mt-4 text-lg leading-relaxed font-semibold text-primary">{project.title}</h3>
      <p className="mt-2 leading-relaxed text-muted-foreground">{project.summary}</p>
      {project.latestUpdate && <p className="mt-3 border-s-2 border-primary/40 ps-3 text-sm leading-relaxed">{project.latestUpdate}</p>}
      <div className="mt-auto space-y-4 pt-5">
        <ProjectProgress label="نسبة التمويل" value={getFundingPercent(project)} fillClass="bg-primary" />
        <ProjectProgress label="نسبة التنفيذ" value={project.executionPercent} fillClass="bg-muted-foreground" />
      </div>
    </article>
  );
}
