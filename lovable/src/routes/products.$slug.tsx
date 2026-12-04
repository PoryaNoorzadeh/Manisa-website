import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { getPublicProducts } from "@/lib/public-content";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const product = (await getPublicProducts()).find((entry) => entry.slug === params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "محصول"} | مانیسا` },
      { name: "description", content: loaderData?.short ?? "" },
      { property: "og:type", content: "product" },
    ],
  }),
  component: Detail,
});

function Detail() {
  const product = Route.useLoaderData();

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-6 pt-12">
        <Link
          to="/products"
          search={{ category: product.category }}
          className="inline-flex items-center gap-2 text-sm font-bold text-accent"
        >
          <ArrowRight className="size-4" /> {product.category}
        </Link>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <figure className="self-start overflow-hidden rounded-[2.5rem] bg-card p-4">
            <img
              src={product.image}
              alt={`تصویر مفهومی ${product.name}`}
              className="aspect-square w-full rounded-[2rem] object-cover"
            />
            <figcaption className="px-3 pt-3 text-sm text-muted-foreground">
              تصویر مفهومی محصول
            </figcaption>
          </figure>
          <div className="py-4">
            <h1 className="text-4xl font-black md:text-5xl">{product.name}</h1>
            <p className="mt-5 text-lg leading-9 text-muted-foreground">{product.description}</p>
            <h2 className="mt-8 text-xl font-black">ویژگی‌های طراحی</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {product.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-2 rounded-2xl bg-card p-3 font-medium"
                >
                  <Check aria-hidden="true" className="size-4 shrink-0 text-accent" /> {feature}
                </li>
              ))}
            </ul>
            <Link
              to="/contact"
              search={{ product: product.slug }}
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl bg-primary px-6 font-bold text-primary-foreground transition hover:bg-accent"
            >
              مشاوره دربارهٔ این محصول
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
