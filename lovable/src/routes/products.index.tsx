import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Page, PageHero } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { products } from "@/lib/data";

export const Route = createFileRoute("/products/")({
  head: () => ({ meta: [{ title: "محصولات | مانیسا" }, { name: "description", content: "خرید کلید هوشمند، هاب و تجهیزات خانه هوشمند مانیسا." }, { property: "og:title", content: "محصولات مانیسا" }, { property: "og:description", content: "فروشگاه تجهیزات خانه هوشمند مانیسا" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Products,
});

function Products() {
  const cats = ["همه", ...new Set(products.map((p) => p.category))];
  const [cat, setCat] = useState("همه");
  const list = cat === "همه" ? products : products.filter((p) => p.category === cat);
  return (
    <Page>
      <PageHero eyebrow="فروشگاه" title="محصولات مانیسا" text="تجهیزاتی با طراحی مینیمال و کیفیت ساخت بالا که در کنار هم یک خانه هوشمند کامل می‌سازند." />
      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap gap-2">{cats.map((c) => <Button variant="presentation" key={c} onClick={() => setCat(c)} className={`rounded-full px-5 py-2.5 font-bold transition ${c === cat ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>{c}</Button>)}</div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>
    </Page>
  );
}
