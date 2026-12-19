import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Lightbulb } from "lucide-react";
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
      <section className="storefront-shell pt-5 sm:pt-8">
        <Link
          to="/products"
          search={{ category: product.category }}
          className="storefront-text-link text-store-accent"
        >
          <ArrowRight aria-hidden="true" className="size-4" /> {product.category}
        </Link>
        <div className="mt-4 grid gap-5 md:grid-cols-[0.94fr_1.06fr] md:gap-x-10 md:gap-y-4 lg:gap-x-16">
          <div className="min-w-0 md:pt-7">
            <h1 className="text-section font-black leading-snug break-words">{product.name}</h1>
            <p className="mt-3 text-base leading-8 text-muted-foreground md:text-lg md:leading-9">
              {product.description}
            </p>
          </div>
          <figure className="storefront-detail-image self-start md:col-start-2 md:row-span-2 md:row-start-1">
            <img
              src={product.image}
              alt={`تصویر مفهومی ${product.name}`}
              fetchPriority="high"
              className="aspect-[1.13] w-full object-cover"
            />
            <figcaption className="px-4 py-3 text-xs text-muted-foreground sm:text-sm">
              تصویر مفهومی محصول
            </figcaption>
          </figure>
          <div className="border-t border-store-line py-5">
            <h2 className="text-xl font-black">ویژگی‌های طراحی</h2>
            <ul className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
              {product.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 py-2 text-sm leading-6 font-medium"
                >
                  <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-store-accent" /> {feature}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link
                to="/contact"
                search={{ product: product.slug }}
                className="storefront-action"
              >
                مشاوره دربارهٔ این محصول <ArrowLeft aria-hidden="true" className="size-4" />
              </Link>
              {product.slug === "smart-switch-9" && (
                <Link to="/" hash="lighting-demo" className="storefront-text-link text-store-accent">
                  <Lightbulb aria-hidden="true" className="size-4" />
                  تجربهٔ نور
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
