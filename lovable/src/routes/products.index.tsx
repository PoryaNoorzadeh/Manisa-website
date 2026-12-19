import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { filterProducts } from "@/lib/catalog";
import { getPublicProducts } from "@/lib/public-content";

type CatalogSearch = { q?: string; category?: string };
const formatCount = new Intl.NumberFormat("fa-IR");

export const Route = createFileRoute("/products/")({
  validateSearch: (search): CatalogSearch => {
    const rawQuery = search["q"];
    const q =
      typeof rawQuery === "string" || typeof rawQuery === "number"
        ? String(rawQuery).slice(0, 100)
        : "";
    const category = typeof search["category"] === "string" ? search["category"].slice(0, 90) : "";
    return { ...(q && { q }), ...(category && { category }) };
  },
  loader: () => getPublicProducts(),
  head: () => ({
    meta: [
      { title: "محصولات | مانیسا" },
      { name: "description", content: "کاتالوگ کلیدها، هاب‌ها و تجهیزات خانه هوشمند مانیسا." },
    ],
  }),
  component: Products,
});

function Products() {
  const { q = "", category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const products = Route.useLoaderData();
  const categories = [...new Set(products.map((product) => product.category))];
  const list = filterProducts(products, q, category);

  return (
    <Page>
      <section className="storefront-shell pt-4 sm:pt-7" aria-labelledby="catalog-title">
        <div className="storefront-catalog-intro storefront-dark px-6 py-8 sm:px-10 sm:py-12">
          <h1 id="catalog-title" className="text-4xl font-black md:text-6xl">محصولات مانیسا</h1>
          <p className="mt-3 max-w-lg leading-8 text-white/75 md:text-lg">
            کاتالوگ کلیدها، هاب‌ها و تجهیزات خانهٔ هوشمند مانیسا.
          </p>
        </div>
      </section>
      <section className="storefront-shell pt-6 sm:pt-8" aria-label="کاتالوگ محصولات">
        <div className="flex flex-col gap-x-6 gap-y-3 border-b border-store-line pb-5 lg:flex-row lg:items-end lg:justify-between">
          <label className="flex w-full max-w-md flex-col gap-2 text-sm font-bold">
            جست‌وجوی محصولات
            <span className="flex min-h-12 items-center gap-3 rounded-xl border border-store-line bg-card px-4 focus-within:ring-2 focus-within:ring-store-accent">
              <Search aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
              <input
                type="search"
                value={q}
                maxLength={100}
                placeholder="مثلاً کلید ۳ پل"
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  void navigate({
                    search: { ...(value && { q: value }), ...(category && { category }) },
                    replace: true,
                  });
                }}
                className="min-w-0 flex-1 bg-transparent py-2 font-normal outline-none"
              />
            </span>
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="دسته‌بندی محصولات">
            {[undefined, ...categories].map((value) => (
              <button
                key={value ?? "all"}
                type="button"
                aria-pressed={value === category}
                onClick={() =>
                  void navigate({ search: { ...(q && { q }), ...(value && { category: value }) } })
                }
                className="min-h-11 rounded-xl border border-store-line bg-card px-3 text-sm font-bold text-muted-foreground transition hover:border-store-accent hover:text-store-accent aria-pressed:border-store-accent aria-pressed:bg-store-accent aria-pressed:text-white sm:px-4"
              >
                {value ?? "همه"}
              </button>
            ))}
          </div>
        </div>
        {list.length ? (
          <>
            <p role="status" className="my-4 text-sm font-medium text-muted-foreground">
              {formatCount.format(list.length)} محصول
            </p>
            <div className="storefront-product-grid">
              {list.map((p) => <ProductCard key={p.slug} p={p} />)}
            </div>
          </>
        ) : (
          <div className="mt-5 rounded-2xl border border-store-line bg-card p-6">
            <p role="status">محصولی با این جست‌وجو پیدا نشد.</p>
            <button
              type="button"
              className="storefront-text-link mt-2 text-store-accent"
              onClick={() => void navigate({ search: {} })}
            >
              پاک کردن جست‌وجو و دسته‌بندی
            </button>
          </div>
        )}
      </section>
    </Page>
  );
}
