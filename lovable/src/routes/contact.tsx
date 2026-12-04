import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";
import { Page, PageHero } from "@/components/site/Layout";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "تماس با ما | مانیسا" }, { name: "description", content: "راه‌های ارتباط با تیم مانیسا و درخواست مشاوره" }, { property: "og:title", content: "تماس با مانیسا" }, { property: "og:description", content: "ارتباط با تیم مانیسا" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Contact,
});

function Contact() {
  return (
    <Page>
      <PageHero eyebrow="تماس با ما" title="خوشحال می‌شویم صدایتان را بشنویم" text="برای مشاوره رایگان، پشتیبانی یا همکاری، پیام بگذارید؛ کمتر از ۲۴ ساعت پاسخ می‌دهیم." />
      <section className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[[Phone, "تلفن", "۰۲۱-۹۱۰۰۰۰۰۰"], [Mail, "ایمیل", "info@manisa.ir"], [MapPin, "آدرس", "تهران، خیابان ولیعصر، برج مانیسا"], [Clock, "ساعات کاری", "شنبه تا پنجشنبه، ۹ تا ۱۸"]].map(([I, t, v]) => { const Icon = I as typeof Phone; return (
            <div key={t as string} className="flex items-center gap-4 rounded-[1.75rem] bg-card p-5"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary text-accent"><Icon className="size-5" /></span><div><div className="text-sm text-muted-foreground">{t as string}</div><div className="font-bold">{v as string}</div></div></div>
          ); })}
        </div>
        <form className="rounded-[2rem] bg-card p-8" onSubmit={(e) => { e.preventDefault(); toast.success("پیام شما ارسال شد"); e.currentTarget.reset(); }}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="cn">نام</Label><Input id="cn" required className="h-12 rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="cp">شماره موبایل</Label><Input id="cp" required dir="ltr" className="h-12 rounded-xl" /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="cm">پیام شما</Label><Textarea id="cm" required rows={6} className="rounded-xl" /></div>
          </div>
          <Button variant="presentation" className="mt-6 h-14 w-full rounded-2xl bg-primary font-bold text-primary-foreground hover:bg-accent">ارسال پیام</Button>
        </form>
      </section>
    </Page>
  );
}
