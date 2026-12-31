import { notFound } from "next/navigation";

import { createNewsDraft, publishNews } from "@/features/news/actions";
import { newsCategories } from "@/features/news/news-data";
import { getStaffNews } from "@/features/news/staff-queries";
import { hasPermission, requireActor } from "@/lib/permissions";

export default async function AdminNewsPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "news.publish")) notFound();
  const items = await getStaffNews();

  return (
    <>
      <h1 className="text-3xl leading-relaxed font-bold text-primary">إدارة الأخبار</h1>
      <form action={createNewsDraft} className="mt-6 max-w-2xl space-y-4 rounded-lg border border-border bg-background p-5">
        <label className="block">عنوان الخبر
          <input name="title" className="ui-field mt-1" minLength={5} maxLength={120} required />
        </label>
        <label className="block">الفئة
          <select name="category" className="ui-field mt-1" required>
            {Object.entries(newsCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="block">نص الخبر
          <textarea name="body" className="ui-field mt-1 min-h-28" minLength={15} maxLength={3000} required />
        </label>
        <button type="submit" className="ui-button">حفظ كمسودة</button>
      </form>
      <ul className="mt-6 grid gap-4 lg:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="rounded-lg border border-border bg-background p-5">
            <h2 className="font-semibold text-primary">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
            {item.publishedAt ? <p className="mt-3 text-sm font-semibold text-primary">منشور</p> : (
              <form action={publishNews} className="mt-4">
                <input name="id" type="hidden" value={item.id} />
                <button type="submit" className="ui-button">نشر الخبر</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
