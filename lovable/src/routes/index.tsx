import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Lightbulb, ShieldCheck, Zap, Wifi, RefreshCw, Smartphone, Fingerprint, Blinds } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { images, products, posts } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "مانیسا | خانه‌ای که شما را می‌شناسد" },
    { name: "description", content: "تجهیزات و اپلیکیشن خانه هوشمند مانیسا؛ کلید هوشمند، هاب مرکزی و سناریوهای خودکار." },
    { property: "og:title", content: "مانیسا | خانه هوشمند" },
    { property: "og:description", content: "تجهیزات و اپلیکیشن خانه هوشمند مانیسا." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

const features = [
  { icon: Lightbulb, title: "روشنایی هوشمند", text: "کنترل مستقل هر چراغ و رنگ نور پس‌زمینه برای هر اتاق." },
  { icon: ShieldCheck, title: "امنیت کامل", text: "ارتباط رمزنگاری‌شده و کارکرد محلی حتی بدون اینترنت." },
  { icon: Zap, title: "صرفه‌جویی انرژی", text: "گزارش مصرف و سناریوهایی که قبض شما را کم می‌کنند." },
  { icon: RefreshCw, title: "آپدیت از راه دور", text: "تجهیزات شما هر روز بهتر می‌شوند، بی‌نیاز به نصاب." },
];

function Index() {
  return (
    <Page>
      {/* hero */}
      <section className="pt-6">
        <div className="relative overflow-hidden bg-primary text-primary-foreground">
          <img src={images.hero} alt="خانه هوشمند مانیسا" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-75" />
          <div className="absolute inset-0 bg-linear-to-l from-primary/90 via-primary/45 to-transparent" />
          <div className="relative mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-1.5 text-sm backdrop-blur"><span className="size-2 animate-pulse rounded-full bg-teal" />نسل جدید خانه هوشمند ایرانی</span>
              <h1 className="mt-5 text-6xl font-black leading-[1.2] md:text-8xl">مانیسا<span className="mt-3 block text-3xl font-bold text-teal md:text-5xl">خانه‌ای که<br className="md:hidden" /> شما را می‌شناسد</span></h1>
              <p className="mt-5 max-w-lg text-base leading-8 text-primary-foreground/85 md:text-lg break-words">با مانیسا چراغ‌ها، پرده‌ها و همه وسیله‌های خانه را از یک اپلیکیشن ساده کنترل کنید؛ از هر جای دنیا.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/products" className="inline-flex h-14 items-center gap-2 rounded-2xl bg-brand px-7 font-bold text-primary shadow-glow transition hover:scale-[1.02]">مشاهده محصولات<ArrowLeft className="size-5" /></Link>
                <Link to="/about" className="inline-flex h-14 items-center rounded-2xl border border-primary-foreground/25 px-7 font-bold backdrop-blur transition hover:bg-primary-foreground/10">آشنایی با مانیسا</Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* stats */}
      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 py-14 md:grid-cols-4">
        {[["+۸۰۰۰", "خانه هوشمند"], ["+۴۵٬۰۰۰", "وسیله متصل"], ["۹۹.۹٪", "پایداری سرویس"], ["۲۴/۷", "پشتیبانی"]].map(([a, b]) => (
          <div key={b} className="text-center"><div className="text-4xl font-black text-accent">{a}</div><div className="mt-2 text-muted-foreground">{b}</div></div>
        ))}
      </section>

      {/* features */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl"><h2 className="text-4xl font-black leading-tight md:text-5xl">همه‌چیز در یک لمس،<br /><span className="text-muted-foreground">بی‌دردسر و زیبا.</span></h2></div>
        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-[2rem] bg-card p-7 transition hover:shadow-soft">
              <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-accent"><f.icon className="size-7" /></span>
              <h3 className="mt-6 text-xl font-extrabold">{f.title}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* app bento */}
      <section className="mx-auto mt-24 grid max-w-7xl gap-5 px-6 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-primary p-10 text-primary-foreground md:col-span-2">
          <Smartphone className="size-10 text-teal" />
          <h3 className="mt-6 text-3xl font-black md:text-4xl">اپلیکیشن مانیسا</h3>
          <p className="mt-4 max-w-md leading-8 text-primary-foreground/70">اتاق‌ها را بسازید، وسیله‌ها را اضافه کنید و برای هر لحظه از روز سناریو داشته باشید. ساده، سریع و کاملاً فارسی.</p>
          <div className="mt-8 flex gap-3"><span className="rounded-2xl bg-primary-foreground px-5 py-3 font-bold text-primary">دانلود اندروید</span><span className="rounded-2xl border border-primary-foreground/25 px-5 py-3 font-bold">نسخه iOS</span></div>
          <img src={images.app} alt="اپلیکیشن مانیسا" loading="lazy" className="absolute -bottom-10 -left-10 hidden w-80 rotate-[-6deg] rounded-[2rem] border-4 border-primary-foreground/10 object-cover md:block" />
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex-1 rounded-[2.5rem] bg-brand p-8 text-primary"><Wifi className="size-8" /><h4 className="mt-4 text-2xl font-black">کارکرد آفلاین</h4><p className="mt-2 leading-7 opacity-80">اینترنت قطع شد؟ خانه شما همچنان هوشمند است.</p></div>
          <div className="flex-1 rounded-[2.5rem] bg-card p-8"><Fingerprint className="size-8 text-accent" /><h4 className="mt-4 text-2xl font-black">حریم خصوصی</h4><p className="mt-2 leading-7 text-muted-foreground">داده‌های شما فقط متعلق به شماست.</p></div>
        </div>
      </section>

      {/* products */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><span className="font-bold text-accent">فروشگاه</span><h2 className="mt-2 text-2xl font-black md:text-4xl">محصولات پرطرفدار</h2></div>
          <Link to="/products" className="flex items-center gap-1 font-bold text-accent">همه محصولات<ArrowLeft className="size-4" /></Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>

      {/* scenarios */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="rounded-[2.5rem] bg-secondary p-10 md:p-14">
          <h2 className="text-3xl font-black text-secondary-foreground md:text-4xl">یک روز با مانیسا</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {[["۰۷:۰۰", "صبح بخیر", "پرده‌ها آرام باز می‌شوند", Blinds], ["۰۸:۳۰", "خروج از خانه", "همه چراغ‌ها خاموش", Lightbulb], ["۱۹:۰۰", "رسیدن به خانه", "نور گرم پذیرایی روشن", Zap], ["۲۳:۰۰", "شب بخیر", "قفل و خاموشی کامل", ShieldCheck]].map(([t, n, d, I]) => {
              const Icon = I as typeof Zap;
              return <div key={t as string} className="rounded-3xl bg-card p-6"><div className="flex items-center justify-between"><span className="text-2xl font-black">{t as string}</span><Icon className="size-6 text-accent" /></div><div className="mt-6 font-extrabold">{n as string}</div><div className="mt-1 text-sm text-muted-foreground">{d as string}</div></div>;
            })}
          </div>
        </div>
      </section>

      {/* blog */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="flex items-end justify-between"><h2 className="text-4xl font-black">تازه‌ها</h2><Link to="/blog" className="flex items-center gap-1 font-bold text-accent">بلاگ<ArrowLeft className="size-4" /></Link></div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group rounded-[2rem] bg-card p-3">
              <img src={p.image} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-[1.5rem] object-cover" />
              <div className="p-4"><span className="text-xs font-bold text-accent">{p.category} · {p.date}</span><h3 className="mt-2 text-lg font-extrabold group-hover:text-accent">{p.title}</h3></div>
            </Link>
          ))}
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-night p-12 text-center text-primary-foreground md:p-20">
          <h2 className="text-4xl font-black md:text-5xl">آماده‌اید خانه‌تان را <span className="text-brand">هوشمند</span> کنید؟</h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/70">کارشناسان ما رایگان مشاوره می‌دهند و بهترین ترکیب را برای خانه شما پیشنهاد می‌کنند.</p>
          <Link to="/contact" className="mt-8 inline-flex h-14 items-center rounded-2xl bg-brand px-8 font-bold text-primary shadow-glow">درخواست مشاوره رایگان</Link>
        </div>
      </section>
    </Page>
  );
}
