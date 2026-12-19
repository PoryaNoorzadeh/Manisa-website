import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { Page, PageHero } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getPublicProducts } from "@/lib/public-content";

type ContactSearch = { product?: string };

export const Route = createFileRoute("/contact")({
  validateSearch: (search): ContactSearch => {
    const slug = search["product"];
    return typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 100
      ? { product: slug }
      : {};
  },
  loaderDeps: ({ search }) => ({ slug: search.product }),
  loader: async ({ deps }) => {
    if (!deps.slug) return null;
    return (await getPublicProducts()).find((product) => product.slug === deps.slug)?.name ?? null;
  },
  head: () => ({
    meta: [
      { title: "تماس با ما | مانیسا" },
      { name: "description", content: "راه‌های ارتباط با مانیسا برای مشاوره، پشتیبانی و همکاری." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const product = Route.useLoaderData();
  return (
    <Page>
      <PageHero
        title="تماس با مانیسا"
        text="برای پرسش دربارهٔ تجهیزات، مشاوره در انتخاب محصول یا همکاری با مانیسا."
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="self-start rounded-[2rem] bg-card p-7">
          <Mail aria-hidden="true" className="size-8 text-accent" />
          <h2 className="mt-4 text-xl font-black">فرم نمایشی</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            اطلاعات نمونه‌اند و پیام ارسال یا ذخیره نمی‌شود.
          </p>
          {product && <p className="mt-4 font-medium">موضوع درخواست: {product}</p>}
        </div>
        <ContactDemo key={product ?? "general"} product={product} />
      </section>
    </Page>
  );
}

function ContactDemo({ product }: { product: string | null }) {
  const [completed, setCompleted] = useState(false);
  return (
    <form
      className="grid gap-5 rounded-[2rem] bg-card p-7"
      onChange={() => setCompleted(false)}
      onSubmit={(event) => {
        event.preventDefault();
        setCompleted(true);
      }}
    >
      <label className="grid gap-2">
        نام
        <Input required maxLength={100} defaultValue="کاربر نمونه" />
      </label>
      <label className="grid gap-2">
        پیام
        <Textarea
          required
          rows={6}
          maxLength={1000}
          defaultValue={
            product
              ? `سلام، دربارهٔ ${product} راهنمایی می‌خواهم.`
              : "سلام، برای انتخاب تجهیزات خانهٔ هوشمند راهنمایی می‌خواهم."
          }
        />
      </label>
      <Button type="submit" className="min-h-12 rounded-2xl">
        امتحان کردن فرم
      </Button>
      {completed && (
        <p role="status" className="text-sm text-accent">
          فرم نمونه بررسی شد. پیامی ارسال نشد.
        </p>
      )}
    </form>
  );
}
