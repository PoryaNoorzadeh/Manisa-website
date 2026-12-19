import { createFileRoute } from "@tanstack/react-router";
import { Heart, Cpu, Users, Target } from "lucide-react";
import { Page, PageHero } from "@/components/site/Layout";
import { images } from "@/lib/data";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "درباره ما | مانیسا" },
      { name: "description", content: "داستان مانیسا؛ تیمی که خانه هوشمند را ساده می‌کند." },
      { property: "og:title", content: "درباره مانیسا" },
      { property: "og:description", content: "داستان و ارزش‌های مانیسا" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <Page>
      <PageHero
        title="ما خانه هوشمند را ساده می‌کنیم"
        text="مانیسا با این باور شکل گرفت که فناوری باید نامرئی باشد؛ کنار شما کار کند، نه این‌که شما را درگیر کند."
      />
      <section className="mx-auto max-w-7xl px-6">
        <img
          src={images.hero}
          alt=""
          className="aspect-[21/9] w-full rounded-[2.5rem] object-cover"
        />
        <div className="mt-16 grid gap-10 md:grid-cols-2">
          <h2 className="text-3xl font-black leading-tight md:text-4xl">
            طراحی خانهٔ هوشمند برای زندگی روزمره
          </h2>
          <div className="space-y-5 text-lg leading-9 text-muted-foreground">
            <p>
              کار مانیسا طراحی تجهیزات و نرم‌افزار برای ساده‌تر کردن کنترل خانه است، از کلیدهای
              روشنایی تا اپلیکیشنی که اتاق‌ها و تجهیزات را کنار هم نشان می‌دهد.
            </p>
            <p>
              هدف ما این است که روشنایی و سناریوهای روزانه در دسترس باشند و همهٔ اعضای خانواده
              بتوانند با آن‌ها کار کنند.
            </p>
          </div>
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-4">
          {[
            [Heart, "انسان‌محور", "طراحی برای همه اعضای خانواده"],
            [Cpu, "ساخت ایران", "طراحی و تولید کاملاً بومی"],
            [Target, "دقت", "کیفیت در هر جزئیات"],
            [Users, "همراهی", "پشتیبانی واقعی و همیشگی"],
          ].map(([I, t, d]) => {
            const Icon = I as typeof Heart;
            return (
              <div key={t as string} className="rounded-[2rem] bg-card p-7">
                <Icon className="size-8 text-accent" />
                <h3 className="mt-5 text-xl font-extrabold">{t as string}</h3>
                <p className="mt-2 text-muted-foreground">{d as string}</p>
              </div>
            );
          })}
        </div>
      </section>
    </Page>
  );
}
