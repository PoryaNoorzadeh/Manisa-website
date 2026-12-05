import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Page, PageHero } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { filterProducts } from "@/lib/catalog";
import { getPublicProducts } from "@/lib/public-content";

type CatalogSearch = { q?: string; category?: string };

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
      <PageHero
        title="محصولات مانیسا"
        text="کاتالوگ کلیدها، هاب‌ها و تجهیزات خانهٔ هوشمند مانیسا."
      />
      <section className="mx-auto max-w-7xl px-6" aria-label="کاتالوگ محصولات">
        <label className="flex max-w-lg flex-col gap-2 font-bold">
          جست‌وجوی محصولات
          <span className="flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-4 focus-within:ring-2 focus-within:ring-ring">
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
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="دسته‌بندی محصولات">
          {[undefined, ...categories].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={value === category}
              onClick={() =>
                void navigate({ search: { ...(q && { q }), ...(value && { category: value }) } })
              }
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${value === category ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
            >
              {value ?? "همه"}
            </button>
          ))}
        </div>
        {list.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8">
            <p role="status">محصولی با این جست‌وجو پیدا نشد.</p>
            <button
              type="button"
              className="mt-3 font-bold text-accent"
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
