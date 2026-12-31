import { demoProjects, projectStatuses, type DemoProject, type ProjectStatus } from "./demo-projects";

function isProjectStatus(value: unknown): value is ProjectStatus {
  return typeof value === "string" && Object.hasOwn(projectStatuses, value);
}

export function getProjectListing(requestedStatus: string | string[] | undefined) {
  const status = isProjectStatus(requestedStatus) ? requestedStatus : undefined;
  const items = status ? demoProjects.filter((project) => project.status === status) : demoProjects;

  return { status, items };
}

export function getFundingPercent({ contributions, targetInPiastres }: DemoProject) {
  const zero = BigInt(0);
  if (targetInPiastres <= zero) return 0;

  const approvedTotal = contributions
    .filter((contribution) => contribution.status === "approved")
    .reduce((total, contribution) => total + contribution.amountInPiastres, zero);

  // Round to the nearest tenth of a percentage point before converting to a display number.
  const tenths = (approvedTotal * BigInt(1000) + targetInPiastres / BigInt(2)) / targetInPiastres;
  return Number(tenths) / 10;
}
