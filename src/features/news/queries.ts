import { demoNews, newsCategories, type NewsCategory } from "./demo-news";

function isNewsCategory(value: unknown): value is NewsCategory {
  return typeof value === "string" && Object.hasOwn(newsCategories, value);
}

export function getNewsListing(requestedCategory: string | string[] | undefined) {
  const category = isNewsCategory(requestedCategory) ? requestedCategory : undefined;
  const items = category ? demoNews.filter((news) => news.category === category) : demoNews;

  return { category, items };
}
