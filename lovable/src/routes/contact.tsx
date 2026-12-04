import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Page, PageHero } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { products } from "@/lib/data";

type ContactSearch = { product?: string };

const configuredEmail = import.meta.env["VITE_MANISA_CONTACT_EMAIL"]?.trim();
const contactEmail = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(configuredEmail ?? "")
  ? configuredEmail
  : undefined;

export const Route = createFileRoute("/contact")({
  validateSearch: (search): ContactSearch => {
    const product = products.find((entry) => entry.slug === search["product"]);
    return product ? { product: product.slug } : {};
  },
  head: () => ({
    meta: [
      { title: "تماس با ما | مانیسا" },
      {
        name: "description",
        content: "راه‌های ارتباط با تیم مانیسا برای مشاوره، پشتیبانی و همکاری.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const { product: slug } = Route.useSearch();
  const product = products.find((entry) => entry.slug === slug);

  return (
    <Page>
      <PageHero
        title="تماس با مانیسا"
        text="برای پرسش دربارهٔ تجهیزات، مشاوره در انتخاب محصول یا همکاری با مانیسا."
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="self-start rounded-[2rem] bg-card p-7">
          <Mail aria-hidden="true" className="size-8 text-accent" />
          <h2 className="mt-4 text-xl font-black">ایمیل مانیسا</h2>
          {contactEmail ? (
            <a
              href={`mailto:${contactEmail}`}
              dir="ltr"
              className="mt-3 inline-block break-all font-bold text-accent"
            >
              {contactEmail}
            </a>
          ) : (
            <p className="mt-3 leading-7 text-muted-foreground">
              نشانی ایمیل رسمی هنوز در این نسخه تنظیم نشده است.
            </p>
          )}
          {product && <p className="mt-4 font-medium">موضوع درخواست: {product.name}</p>}
        </div>
        {contactEmail && (
          <ContactForm key={slug ?? "general"} email={contactEmail} productName={product?.name} />
        )}
      </section>
    </Page>
  );
}

function ContactForm({ email, productName }: { email: string; productName: string | undefined }) {
  const [draftLink, setDraftLink] = useState("");

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    if (!name || !message) return;

    const subject = productName ? `مشاوره دربارهٔ ${productName}` : "تماس با مانیسا";
    const body = `${message}\n\nنام: ${name}`;
    setDraftLink(
      `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
  }

  return (
    <form
      className="grid gap-5 rounded-[2rem] bg-card p-7"
      onSubmit={prepareDraft}
      onChange={() => setDraftLink("")}
    >
      <div className="space-y-2">
        <Label htmlFor="contact-name">نام</Label>
        <Input id="contact-name" name="name" autoComplete="name" required maxLength={100} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">پیام</Label>
        <Textarea id="contact-message" name="message" rows={6} required maxLength={1000} />
      </div>
      <Button type="submit" className="min-h-12 rounded-2xl">
        آماده‌سازی پیش‌نویس ایمیل
      </Button>
      <p className="text-sm leading-6 text-muted-foreground">
        بعد از آماده‌سازی، پیش‌نویس را در برنامهٔ ایمیل خود باز و ارسال کنید.
      </p>
      {draftLink && (
        <a className="font-bold text-accent" href={draftLink}>
          باز کردن پیش‌نویس در برنامهٔ ایمیل
        </a>
      )}
    </form>
  );
}
