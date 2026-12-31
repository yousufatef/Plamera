import Link from "next/link";

import { PalmScene } from "@/components/custom/palm-scene";
import { NewsCard } from "@/features/news/components/news-card";
import { getNewsListing } from "@/features/news/queries";
import { ProjectCard } from "@/features/projects/components/project-card";
import { getProjectListing } from "@/features/projects/queries";

export default async function HomePage() {
  const [{ items: latestNews }, { items: currentProjects }] = await Promise.all([
    getNewsListing(undefined, 3),
    getProjectListing("in_progress"),
  ]);
  return (
    <div className="mx-auto w-full max-w-6xl space-y-section px-gutter py-section">
      <section aria-labelledby="home-heading" className="neighborhood-hero grid items-center gap-8 md:grid-cols-[4fr_5fr] lg:gap-16">
        <div>
          <h1 id="home-heading" className="text-5xl leading-tight font-bold text-primary lg:text-7xl">
            حي بالميرا
          </h1>
          <p className="mt-5 max-w-md text-xl leading-relaxed text-muted-foreground">
            تابع أخبار الخدمات ومواعيد الفعاليات وتقدّم مشروعات الحي.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a className="ui-button" href="#latest-news">آخر أخبار الحي</a>
            <a className="ui-text-link" href="#about">عن المنصة</a>
          </div>
        </div>
        <PalmScene />
      </section>
      <div className="neighborhood-feed space-y-12">
        <section aria-labelledby="latest-news">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
            <div>
              <h2 id="latest-news" className="text-2xl leading-relaxed font-semibold text-primary">
                أحدث الأخبار
              </h2>
            </div>
            <Link href="/news" className="ui-text-link">كل الأخبار</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((news) => <li key={news.id}><NewsCard news={news} /></li>)}
          </ul>
          {latestNews.length === 0 && <p className="text-muted-foreground">لا توجد أخبار منشورة حاليًا.</p>}
        </section>
        <section aria-labelledby="current-projects">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
            <div>
              <h2 id="current-projects" className="text-2xl leading-relaxed font-semibold text-primary">
                المشروعات الجارية
              </h2>
            </div>
            <Link href="/projects" className="ui-text-link">كل المشروعات</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {currentProjects.map((project) => <li key={project.id}><ProjectCard project={project} /></li>)}
          </ul>
          {currentProjects.length === 0 && <p className="text-muted-foreground">لا توجد مشروعات جارية حاليًا.</p>}
        </section>
      </div>
      <section
        id="about"
        aria-labelledby="about-heading"
        className="rounded-lg border border-border bg-muted px-gutter py-8 md:py-12"
      >
        <h2 id="about-heading" className="text-2xl leading-relaxed font-semibold">عن المنصة</h2>
        <p className="mt-4 text-lg leading-loose text-muted-foreground">
          مرجع لسكان حي بالميرا لمتابعة أخبار الحي ومعرفة ما يجري في المشروعات التي تخدمه.
        </p>
        <a className="ui-text-link mt-4" href="#main-content">
          العودة إلى بداية الصفحة
        </a>
      </section>
    </div>
  );
}
