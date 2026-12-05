import { createFileRoute, Link } from "@tanstack/react-router";
import { Page, PageHero } from "@/components/site/Layout";
import { getPublicPosts } from "@/lib/public-content";

export const Route = createFileRoute("/blog/")({
  loader: () => getPublicPosts(),
  head: () => ({
    meta: [
      { title: "بلاگ و اخبار | مانیسا" },
      { name: "description", content: "اخبار، راهنما و مقالات خانه هوشمند مانیسا" },
      { property: "og:title", content: "بلاگ مانیسا" },
      { property: "og:description", content: "اخبار و مقالات خانه هوشمند" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Blog,
});

function Blog() {
  const posts = Route.useLoaderData();
  const [first, ...rest] = posts;
  return (
    <Page>
      <PageHero
        title="اخبار و دانستنی‌ها"
        text="تازه‌ترین اخبار مانیسا، راهنماهای کاربردی و ایده‌هایی برای خانه‌ای هوشمندتر."
      />
      <section className="mx-auto max-w-7xl px-6">
        {first && (
          <Link
            to="/blog/$slug"
            params={{ slug: first.slug }}
            className="group grid overflow-hidden rounded-[2.5rem] bg-card md:grid-cols-2"
          >
            <img src={first.image} alt="" className="h-full min-h-72 w-full object-cover" />
            <div className="flex flex-col justify-center p-10">
              <span className="text-sm font-bold text-accent">{first.category}</span>
              <h2 className="mt-3 text-3xl font-black group-hover:text-accent">{first.title}</h2>
              <p className="mt-4 leading-8 text-muted-foreground">{first.excerpt}</p>
            </div>
          </Link>
        )}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {rest.map((p) => (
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
                className="aspect-[16/9] w-full rounded-[1.5rem] object-cover"
              />
              <div className="p-5">
                <span className="text-xs font-bold text-accent">{p.category}</span>
                <h3 className="mt-2 text-xl font-extrabold group-hover:text-accent">{p.title}</h3>
                <p className="mt-2 text-muted-foreground">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}
