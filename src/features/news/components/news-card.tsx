import { newsCategories, type NewsItem } from "../news-data";

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function NewsCard({ news }: { news: NewsItem }) {
  return (
    <article className="neighborhood-card h-full rounded-lg border border-border bg-white/55 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="rounded-full bg-muted px-3 py-1 font-semibold text-primary">
          {newsCategories[news.category]}
        </span>
        <time dateTime={news.publishedAt} className="text-muted-foreground">
          {dateFormatter.format(new Date(news.publishedAt))}
        </time>
      </div>
      <h3 className="mt-4 text-lg leading-relaxed font-semibold text-primary">{news.title}</h3>
      <p className="mt-2 leading-relaxed text-muted-foreground">{news.summary}</p>
    </article>
  );
}
