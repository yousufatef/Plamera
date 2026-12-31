import { and, eq, sql } from "drizzle-orm";
import { connection } from "next/server";

import { getDatabase } from "@/db";
import { projects } from "@/db/schema/community";
import { transactions } from "@/db/schema/finance";
import { projectUpdates } from "@/db/schema/records";
import { hasDatabaseUrl } from "@/lib/env";

import { projectStatuses, type ProjectStatus, type ProjectSummary } from "./project-data";

function isProjectStatus(value: unknown): value is ProjectStatus {
  return typeof value === "string" && Object.hasOwn(projectStatuses, value);
}

export async function getProjectListing(requestedStatus: string | string[] | undefined) {
  await connection();
  const status = isProjectStatus(requestedStatus) ? requestedStatus : undefined;
  const items: ProjectSummary[] = hasDatabaseUrl() ? await getDatabase().select({
    id: projects.id,
    title: projects.name,
    summary: projects.description,
    status: projects.status,
    targetInPiastres: projects.targetCost,
    executionPercent: projects.executionPercent,
    fundedInPiastres: sql`coalesce(sum(${transactions.amount}), 0)`.mapWith(BigInt),
    latestUpdate: sql<string | null>`(
      select ${projectUpdates.body} from ${projectUpdates}
      where ${projectUpdates.projectId} = ${projects.id}
      order by ${projectUpdates.createdAt} desc, ${projectUpdates.id} desc limit 1
    )`,
  }).from(projects).leftJoin(transactions, and(
    eq(transactions.projectId, projects.id),
    eq(transactions.type, "contribution"),
    eq(transactions.status, "approved"),
  )).where(status ? eq(projects.status, status) : undefined)
    .groupBy(projects.id).orderBy(projects.id) : [];
  return { status, items };
}

export function getFundingPercent({ fundedInPiastres, targetInPiastres }: ProjectSummary) {
  const zero = BigInt(0);
  if (targetInPiastres <= zero) return 0;

  // Round to the nearest tenth of a percentage point before converting to a display number.
  const tenths = (fundedInPiastres * BigInt(1000) + targetInPiastres / BigInt(2)) / targetInPiastres;
  return Number(tenths) / 10;
}
