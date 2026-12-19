import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Blinds,
  Fingerprint,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  Wifi,
  Zap,
} from "lucide-react";
import { HomeHero } from "@/components/site/HomeHero";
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
      switchListed: products.some((product) => product.slug === "smart-switch-9"),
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
  { icon: Lightbulb, title: "روشنایی هوشمند", text: "کنترل جداگانهٔ چراغ‌ها" },
  { icon: ShieldCheck, title: "کنترل محلی", text: "روی شبکهٔ خانگی" },
  { icon: Zap, title: "مدیریت مصرف", text: "با سناریوهای زمان‌بندی‌شده" },
  { icon: RefreshCw, title: "به‌روزرسانی", text: "برای تجهیزات سازگار" },
];

const scenarios = [
  { time: "07:00", title: "صبح بخیر", text: "پرده‌ها آرام باز می‌شوند", icon: Blinds },
  { time: "08:30", title: "خروج از خانه", text: "چراغ‌ها خاموش می‌شوند", icon: Lightbulb },
  { time: "19:00", title: "رسیدن به خانه", text: "نور گرم پذیرایی روشن می‌شود", icon: Zap },
  { time: "23:00", title: "شب بخیر", text: "در قفل و چراغ‌ها خاموش می‌شوند", icon: ShieldCheck },
];
const timeDigits = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 });

function Index() {
  const { products, posts, switchListed, matter, appGuide } = Route.useLoaderData();

  return (
    <Page>
      <HomeHero />

      <section className="storefront-shell" aria-label="قابلیت‌های خانهٔ هوشمند">
        <ul className="storefront-features">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 sm:gap-4">
              <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-store-accent" />
              <div>
                <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
                <p className="mt-0.5 text-xs leading-6 text-muted-foreground sm:text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {products.length > 0 && (
        <section className="storefront-shell storefront-section" aria-labelledby="products-title">
          <div className="storefront-section-header">
            <h2 id="products-title" className="text-section font-black">محصولات مانیسا</h2>
            <Link to="/products" className="storefront-text-link text-store-accent">
              همهٔ محصولات <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="storefront-product-grid">
            {products.map((p) => <ProductCard key={p.slug} p={p} heading="h3" />)}
          </div>
        </section>
      )}

      <LightingDemo switchListed={switchListed} />

      <section className="storefront-shell storefront-section" aria-labelledby="app-title">
        <div className="storefront-app">
          <div className="p-6 sm:p-9 lg:p-12">
            <h2 id="app-title" className="text-section font-black">اپلیکیشن مانیسا</h2>
            <p className="mt-4 max-w-md leading-8 text-muted-foreground">
              اتاق‌ها و تجهیزات را در اپلیکیشن فارسی مانیسا مرتب کنید و برای ساعت‌های مختلف روز
              سناریو بسازید.
            </p>
            {appGuide && (
              <Link
                to="/blog/$slug"
                params={{ slug: "manisa-app-update" }}
                className="storefront-text-link mt-3 text-store-accent"
              >
                آشنایی با اپلیکیشن <ArrowLeft aria-hidden="true" className="size-4" />
              </Link>
            )}
            <div className="mt-5 grid gap-3 border-t border-store-line pt-5">
              <p className="flex items-start gap-3 text-sm leading-7 text-muted-foreground">
                <Wifi aria-hidden="true" className="mt-1 size-4 shrink-0 text-store-accent" />
                امکانات آفلاین به مدل و پیکربندی تجهیزات بستگی دارد.
              </p>
              {matter && (
                <Link
                  to="/blog/$slug"
                  params={{ slug: "matter" }}
                  className="storefront-text-link text-store-accent"
                >
                  <Fingerprint aria-hidden="true" className="size-4" />
                  استاندارد Matter چیست؟
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </Link>
              )}
            </div>
          </div>
          <img
            src={images.app}
            alt="نمای مفهومی اپلیکیشن مانیسا روی تلفن همراه"
            width={1448}
            height={1086}
            loading="lazy"
          />
        </div>
      </section>

      <section className="storefront-shell storefront-section" aria-labelledby="scenarios-title">
        <div className="storefront-section-header">
          <h2 id="scenarios-title" className="text-section font-black">یک روز با مانیسا</h2>
        </div>
        <ol className="grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {scenarios.map(({ time, title, text, icon: Icon }) => (
            <li key={time} className="border-t border-store-line pt-4">
              <div className="flex items-center justify-between gap-3 text-store-accent">
                <time dateTime={time} className="text-xl font-extrabold tabular-nums">
                  {time.split(":").map((part) => timeDigits.format(Number(part))).join(":")}
                </time>
                <Icon aria-hidden="true" className="size-5" />
              </div>
              <h3 className="mt-3 font-extrabold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {posts.length > 0 && (
        <section className="storefront-shell storefront-section" aria-labelledby="posts-title">
          <div className="storefront-section-header">
            <h2 id="posts-title" className="text-section font-black">تازه‌ها</h2>
            <Link to="/blog" className="storefront-text-link text-store-accent">
              همهٔ مطالب <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post) => (
              <article key={post.slug} className="storefront-post group">
                <Link to="/blog/$slug" params={{ slug: post.slug }}>
                  <div className="overflow-hidden">
                    <img
                      src={post.image}
                      alt=""
                      loading="lazy"
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-bold text-store-accent">{post.category}</p>
                    <h3 className="mt-2 font-extrabold leading-7 group-hover:text-store-accent">
                      {post.title}
                    </h3>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="storefront-shell storefront-section" aria-labelledby="consultation-title">
        <div className="storefront-cta storefront-dark">
          <div>
            <h2 id="consultation-title" className="text-section font-black">
              برای انتخاب تجهیزات راهنمایی می‌خواهید؟
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-white/75">
              دربارهٔ سازگاری و گزینه‌های مناسب برای خانهٔ خود با مانیسا گفت‌وگو کنید.
            </p>
          </div>
          <Link to="/contact" className="storefront-action">
            درخواست مشاوره <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </Page>
  );
}
