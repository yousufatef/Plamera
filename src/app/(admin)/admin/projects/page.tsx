import { notFound } from "next/navigation";

import { updateProject } from "@/features/projects/actions";
import { projectStatuses } from "@/features/projects/project-data";
import { getProjectListing } from "@/features/projects/queries";
import { hasGlobalPermission, requireActor } from "@/lib/permissions";

export default async function AdminProjectsPage() {
  const actor = await requireActor();
  if (!hasGlobalPermission(actor, "projects.manage")) notFound();
  const { items } = await getProjectListing(undefined);

  return (
    <>
      <h1 className="text-3xl leading-relaxed font-bold text-primary">إدارة المشروعات</h1>
      <ul className="mt-6 grid gap-4 lg:grid-cols-2">
        {items.map((project) => (
          <li key={project.id} className="rounded-lg border border-border bg-background p-5">
            <h2 className="font-semibold text-primary">{project.title}</h2>
            <form action={updateProject} className="mt-4 space-y-4">
              <input name="id" type="hidden" value={project.id} />
              <label className="block">حالة المشروع
                <select name="status" defaultValue={project.status} className="ui-field mt-1" required>
                  {Object.entries(projectStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="block">نسبة التنفيذ
                <input name="progress" type="number" min={0} max={100} step={1} defaultValue={project.executionPercent} className="ui-field mt-1" required />
              </label>
              <label className="block">التحديث المنشور
                <textarea name="update" className="ui-field mt-1" minLength={10} maxLength={1000} required />
              </label>
              <button type="submit" className="ui-button">نشر التحديث</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
