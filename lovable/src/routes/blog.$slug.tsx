import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { getPublicPosts } from "@/lib/public-content";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const p = (await getPublicPosts()).find((x) => x.slug === params.slug);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "مطلب"} | مانیسا` },
      { name: "description", content: loaderData?.excerpt ?? "" },
      { property: "og:title", content: loaderData?.title ?? "مانیسا" },
      { property: "og:description", content: loaderData?.excerpt ?? "" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PostPage,
  notFoundComponent: () => (
    <Page>
      <div className="py-40 text-center text-2xl font-bold">مطلب پیدا نشد</div>
    </Page>
  ),
  errorComponent: () => (
    <Page>
      <div className="py-40 text-center">خطایی رخ داد</div>
    </Page>
  ),
});

function PostPage() {
  const p = Route.useLoaderData();
  return (
    <Page>
      <article className="mx-auto max-w-3xl px-6 pt-12">
        <Link to="/blog" className="flex items-center gap-1 text-sm font-bold text-accent">
          <ArrowRight className="size-4" />
          بازگشت به بلاگ
        </Link>
        <span className="mt-6 block text-sm font-bold text-muted-foreground">{p.category}</span>
        <h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">{p.title}</h1>
        <img
          src={p.image}
          alt=""
          className="mt-8 aspect-[16/9] w-full rounded-[2rem] object-cover"
        />
        <div className="mt-8 space-y-6 text-lg leading-9 text-foreground/85">
          {p.content.split("\n\n").map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
      </article>
    </Page>
  );
}
