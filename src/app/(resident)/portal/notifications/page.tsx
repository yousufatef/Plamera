import { redirect } from "next/navigation";

import { markNotificationRead } from "@/features/notifications/actions";
import { getOwnNotifications } from "@/features/notifications/queries";
import { requireActor } from "@/lib/permissions";

const date = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeZone: "Africa/Cairo" });

export default async function NotificationsPage() {
  const actor = await requireActor();
  if (actor.verificationStatus !== "verified") redirect("/portal");
  const items = await getOwnNotifications();
  return (
    <section aria-labelledby="notifications-heading" className="max-w-3xl">
      <h1 id="notifications-heading" className="text-3xl font-bold text-primary">الإشعارات</h1>
      {items.length === 0 && <p className="mt-4 text-muted-foreground">لا توجد إشعارات حاليًا.</p>}
      <ul className="mt-5 space-y-4">
        {items.map((item) => (
          <li key={item.id} className="neighborhood-card rounded-lg border border-border bg-white/55 p-5">
            <p className={item.readAt ? "text-muted-foreground" : "font-semibold text-primary"}>{item.title}</p>
            <time className="mt-2 block text-sm text-muted-foreground" dateTime={item.createdAt.toISOString()}>{date.format(item.createdAt)}</time>
            {item.readAt === null && (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={item.id} />
                <button type="submit" className="ui-text-link">تحديد كمقروء</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
