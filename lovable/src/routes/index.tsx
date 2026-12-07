import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Lightbulb,
  ShieldCheck,
  Zap,
  Wifi,
  RefreshCw,
  Smartphone,
  Fingerprint,
  Blinds,
} from "lucide-react";
import { Page } from "@/components/site/Layout";
import { LightingDemo } from "@/components/site/LightingDemo";
import { ProductCard } from "@/components/site/ProductCard";
import { images } from "@/lib/data";
import { getPublicPosts, getPublicProducts } from "@/lib/public-content";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [products, posts] = await Promise.all([getPublicProducts(), getPublicPosts()]);
    return {
      products: products.slice(0, 4),
      posts: posts.slice(0, 4),
      matter: posts.some((post) => post.slug === "matter"),
      appGuide: posts.some((post) => post.slug === "manisa-app-update"),
    };
  },
  head: () => ({
    meta: [
      { title: "مانیسا | خانه‌ای که شما را می‌شناسد" },
      {
        name: "description",
        content:
          "تجهیزات و اپلیکیشن خانه هوشمند مانیسا؛ کلید هوشمند، هاب مرکزی و سناریوهای خودکار.",
      },
      { property: "og:title", content: "مانیسا | خانه هوشمند" },
      { property: "og:description", content: "تجهیزات و اپلیکیشن خانه هوشمند مانیسا." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  {
    icon: Lightbulb,
    title: "روشنایی هوشمند",
    text: "کنترل مستقل هر چراغ و رنگ نور پس‌زمینه برای هر اتاق.",
  },
  { icon: ShieldCheck, title: "کنترل محلی", text: "مدیریت تجهیزات سازگار روی شبکهٔ خانگی." },
  { icon: Zap, title: "مدیریت مصرف", text: "زمان‌بندی برای روشنایی و سناریوهای روزمره." },
  {
    icon: RefreshCw,
    title: "به‌روزرسانی تجهیزات",
    text: "آشنایی با به‌روزرسانی نرم‌افزار دستگاه‌های سازگار.",
  },
];

function Index() {
  const { products, posts, matter, appGuide } = Route.useLoaderData();
  return (
    <Page>
      {/* hero */}
      <section className="pt-6">
        <div className="relative overflow-hidden bg-primary text-primary-foreground">
          <img
            src={images.hero}
            alt="خانه هوشمند مانیسا"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[18%_center] opacity-75 md:object-center"
          />
          <div className="absolute inset-0 bg-linear-to-l from-primary/95 via-primary/65 to-transparent md:from-primary/90 md:via-primary/45" />
          <div className="relative mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-20">
            <div>
              <h1 className="mt-5 text-6xl font-black leading-[1.2] md:text-8xl">
                مانیسا
                <span className="mt-3 block text-3xl font-bold text-teal md:text-5xl">
                  خانه‌ای که
                  <br className="md:hidden" /> شما را می‌شناسد
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-8 text-primary-foreground/85 md:text-lg break-words">
                روشنایی، پرده‌ها و تجهیزات سازگار خانه را از یک اپلیکیشن فارسی مدیریت کنید.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex h-14 items-center gap-2 rounded-2xl bg-brand px-7 font-bold text-primary shadow-glow transition hover:scale-[1.02]"
                >
                  مشاهده محصولات
                  <ArrowLeft className="size-5" />
                </Link>
                <a
                  href="#lighting-demo"
                  className="inline-flex h-14 items-center rounded-2xl border border-primary-foreground/25 px-7 font-bold backdrop-blur transition hover:bg-primary-foreground/10"
                >
                  تجربهٔ نور
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto mt-20 max-w-7xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-black leading-tight md:text-5xl">
            همه‌چیز در یک لمس،
            <br />
            <span className="text-muted-foreground">بی‌دردسر و زیبا.</span>
          </h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-[2rem] bg-card p-7 transition hover:shadow-soft">
              <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-accent">
                <f.icon className="size-7" />
              </span>
              <h3 className="mt-6 text-xl font-extrabold">{f.title}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <LightingDemo />

      {/* app bento */}
      <section className="mx-auto mt-24 grid max-w-7xl gap-5 px-6 md:grid-cols-3">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[2.5rem] bg-primary p-7 text-primary-foreground sm:p-10 md:col-span-2 lg:grid-cols-2">
          <div>
            <Smartphone className="size-10 text-teal" />
            <h2 className="mt-6 text-3xl font-black md:text-4xl">اپلیکیشن مانیسا</h2>
            <p className="mt-4 max-w-md leading-8 text-primary-foreground/70">
              اتاق‌ها را بسازید، وسیله‌ها را اضافه کنید و برای هر لحظه از روز سناریو داشته باشید.
              ساده، سریع و کاملاً فارسی.
            </p>
            {appGuide && (
              <Link
                to="/blog/$slug"
                params={{ slug: "manisa-app-update" }}
                className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-teal"
              >
                آشنایی با اپلیکیشن <ArrowLeft className="size-4" />
              </Link>
            )}
          </div>
          <img
            src={images.app}
            alt="نمای مفهومی اپلیکیشن مانیسا"
            loading="lazy"
            className="aspect-[4/3] w-full rounded-[2rem] border-4 border-primary-foreground/10 object-cover"
          />
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex-1 rounded-[2.5rem] bg-brand p-8 text-primary">
            <Wifi className="size-8" />
            <h3 className="mt-4 text-2xl font-black">کارکرد محلی</h3>
            <p className="mt-2 leading-7 opacity-80">
              امکانات آفلاین به مدل و پیکربندی تجهیزات بستگی دارد.
            </p>
          </div>
          <div className="flex-1 rounded-[2.5rem] bg-card p-8">
            <Fingerprint className="size-8 text-accent" />
            <h3 className="mt-4 text-2xl font-black">سازگاری تجهیزات</h3>
            {matter && (
              <Link
                to="/blog/$slug"
                params={{ slug: "matter" }}
                className="mt-2 inline-flex items-center gap-2 font-bold text-accent"
              >
                Matter چیست؟ <ArrowLeft className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* products */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-black md:text-4xl">محصولات مانیسا</h2>
          <Link to="/products" className="flex items-center gap-1 font-bold text-accent">
            همه محصولات
            <ArrowLeft className="size-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      </section>

      {/* scenarios */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="rounded-[2.5rem] bg-secondary p-10 md:p-14">
          <h2 className="text-3xl font-black text-secondary-foreground md:text-4xl">
            یک روز با مانیسا
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {[
              ["۰۷:۰۰", "صبح بخیر", "پرده‌ها آرام باز می‌شوند", Blinds],
              ["۰۸:۳۰", "خروج از خانه", "همه چراغ‌ها خاموش", Lightbulb],
              ["۱۹:۰۰", "رسیدن به خانه", "نور گرم پذیرایی روشن", Zap],
              ["۲۳:۰۰", "شب بخیر", "قفل و خاموشی کامل", ShieldCheck],
            ].map(([t, n, d, I]) => {
              const Icon = I as typeof Zap;
              return (
                <div key={t as string} className="rounded-3xl bg-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black">{t as string}</span>
                    <Icon className="size-6 text-accent" />
                  </div>
                  <div className="mt-6 font-extrabold">{n as string}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{d as string}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* blog */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="flex items-end justify-between">
          <h2 className="text-4xl font-black">تازه‌ها</h2>
          <Link to="/blog" className="flex items-center gap-1 font-bold text-accent">
            بلاگ
            <ArrowLeft className="size-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.slug}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group rounded-[2rem] bg-card p-3"
            >
              <img
                src={p.image}
                alt=""
                loading="lazy"
                className="aspect-[16/10] w-full rounded-[1.5rem] object-cover"
              />
              <div className="p-4">
                <span className="text-xs font-bold text-accent">{p.category}</span>
                <h3 className="mt-2 text-lg font-extrabold group-hover:text-accent">{p.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto mt-24 max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-night p-7 text-center text-primary-foreground md:p-20">
          <h2 className="text-3xl font-black md:text-5xl">
            آماده‌اید خانه‌تان را <span className="text-brand">هوشمند</span> کنید؟
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/70">
            دربارهٔ سازگاری تجهیزات و انتخاب گزینهٔ مناسب برای خانهٔ خود با مانیسا گفت‌وگو کنید.
          </p>
          <Link
            to="/contact"
            className="mt-8 inline-flex h-14 items-center rounded-2xl bg-brand px-8 font-bold text-primary shadow-glow"
          >
            درخواست مشاوره
          </Link>
        </div>
      </section>
    </Page>
  );
}
