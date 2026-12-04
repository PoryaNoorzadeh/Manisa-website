import { Button } from "@/components/ui/button";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Page } from "@/components/site/Layout";
import { products, toman, fa } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => { const p = products.find((x) => x.slug === params.slug); if (!p) throw notFound(); return p; },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.name ?? "محصول"} | مانیسا` }, { name: "description", content: loaderData?.short ?? "" }, { property: "og:title", content: loaderData?.name ?? "مانیسا" }, { property: "og:description", content: loaderData?.short ?? "" }, { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary" }] }),
  component: Detail,
  notFoundComponent: () => <Page><div className="py-40 text-center text-2xl font-bold">محصول پیدا نشد</div></Page>,
  errorComponent: () => <Page><div className="py-40 text-center">خطایی رخ داد</div></Page>,
});

function Detail() {
  const p = Route.useLoaderData();
  const { add } = useStore();
  return (
    <Page>
      <section className="mx-auto grid max-w-7xl gap-10 px-6 pt-12 md:grid-cols-2">
        <div className="overflow-hidden rounded-[2.5rem] bg-card p-4"><img src={p.image} alt={p.name} className="aspect-square w-full rounded-[2rem] object-cover" /></div>
        <div className="py-4">
          <Link to="/products" className="text-sm font-bold text-accent">{p.category}</Link>
          <h1 className="mt-3 text-4xl font-black md:text-5xl">{p.name}</h1>
          <p className="mt-5 text-lg leading-9 text-muted-foreground">{p.description}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3">{p.features.map((f) => <li key={f} className="flex items-center gap-2 rounded-2xl bg-card p-3 font-medium"><Check className="size-4 text-accent" />{f}</li>)}</ul>
          <div className="mt-8 rounded-[2rem] bg-card p-6">
            <div className="flex items-end justify-between">
              <div>{p.compareAt && <div className="text-muted-foreground line-through">{toman(p.compareAt)}</div>}<div className="text-3xl font-black">{toman(p.price)}</div></div>
              <span className="text-sm text-muted-foreground">موجودی: {fa(p.stock)} عدد</span>
            </div>
            <Button variant="presentation" onClick={() => { add(p.slug); toast.success("به سبد خرید اضافه شد"); }} className="mt-6 h-14 w-full rounded-2xl bg-primary font-bold text-primary-foreground transition hover:bg-accent">افزودن به سبد خرید</Button>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center text-sm text-muted-foreground">
            {[[Truck, "ارسال سریع"], [ShieldCheck, "۲ سال گارانتی"], [RefreshCw, "آپدیت رایگان"]].map(([I, t]) => { const Icon = I as typeof Truck; return <div key={t as string} className="flex flex-col items-center gap-2"><Icon className="size-6 text-accent" />{t as string}</div>; })}
          </div>
        </div>
      </section>
    </Page>
  );
}
