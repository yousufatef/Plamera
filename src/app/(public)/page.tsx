export default function HomePage() {
  return (
    <main
      id="main-content"
      className="mx-auto grid min-h-screen max-w-6xl content-center gap-10 px-gutter py-section md:grid-cols-2 md:items-center md:gap-16"
    >
      <div>
        <div aria-hidden="true" className="mb-6 h-1 w-12 rounded-full bg-primary" />
        <h1 className="text-5xl leading-tight font-bold text-primary md:text-7xl">حي بالميرا</h1>
        <p className="mt-5 max-w-md text-xl leading-relaxed text-muted-foreground">
          أخبار الحي ومشروعاته في مكان واحد.
        </p>
        <a className="ui-button mt-8" href="#about">
          عن المنصة
        </a>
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
    </main>
  );
}
