import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShoppingBag, User, Menu, X, Instagram, Send, Phone, Mail, MapPin } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import { useStore } from "@/lib/store";
import { fa } from "@/lib/data";

const nav = [
  { to: "/", label: "خانه" },
  { to: "/products", label: "محصولات" },
  { to: "/blog", label: "بلاگ" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
] as const;

export function Header() {
  const { count, user } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-border/60 bg-card/80 px-5 py-3 shadow-soft backdrop-blur-xl">
        <Link to="/"><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground" activeProps={{ className: "bg-secondary !text-secondary-foreground" }}>{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/cart" className="relative grid size-11 place-items-center rounded-full bg-muted transition hover:bg-secondary" aria-label="سبد خرید">
            <ShoppingBag className="size-5" />
            {count > 0 && <span className="absolute -top-1 -left-1 grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">{fa(count)}</span>}
          </Link>
          <Link to={user ? "/admin" : "/login"} className="hidden h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 sm:flex">
            <User className="size-4" />{user ? "پنل مدیریت" : "ورود"}
          </Link>
          <Button variant="presentation" className="grid size-11 place-items-center rounded-full bg-muted md:hidden" onClick={() => setOpen(!open)} aria-label="منو">{open ? <X className="size-5" /> : <Menu className="size-5" />}</Button>
        </div>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl border border-border bg-card p-3 shadow-soft md:hidden">
          {nav.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 font-medium hover:bg-muted">{n.label}</Link>)}
          <Link to={user ? "/admin" : "/login"} onClick={() => setOpen(false)} className="mt-2 block rounded-2xl bg-primary px-4 py-3 text-center font-bold text-primary-foreground">{user ? "پنل مدیریت" : "ورود / ثبت‌نام"}</Link>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-night text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm leading-8 text-primary-foreground/70">مانیسا خانه شما را به فضایی هوشمند، امن و کم‌مصرف تبدیل می‌کند؛ با تجهیزات طراحی‌شده در ایران و نرم‌افزاری که هر روز بهتر می‌شود.</p>
          <div className="mt-6 flex gap-3">
            {[Instagram, Send].map((I, i) => <span key={i} className="grid size-10 place-items-center rounded-full bg-primary-foreground/10"><I className="size-4" /></span>)}
          </div>
        </div>
        <div>
          <h4 className="font-bold">دسترسی سریع</h4>
          <ul className="mt-4 space-y-3 text-primary-foreground/70">{nav.map((n) => <li key={n.to}><Link to={n.to} className="hover:text-teal">{n.label}</Link></li>)}</ul>
        </div>
        <div>
          <h4 className="font-bold">ارتباط با ما</h4>
          <ul className="mt-4 space-y-3 text-primary-foreground/70">
            <li className="flex gap-2"><Phone className="size-4 text-teal" /><span dir="ltr">۰۲۱-۹۱۰۰۰۰۰۰</span></li>
            <li className="flex gap-2"><Mail className="size-4 text-teal" />info@manisa.ir</li>
            <li className="flex gap-2"><MapPin className="size-4 text-teal" />تهران، خیابان ولیعصر</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 py-6 text-center text-sm text-primary-foreground/50">© ۱۴۰۵ مانیسا. تمامی حقوق محفوظ است.</div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="min-h-screen"><Header /><main>{children}</main><Footer /></div>;
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-16 pb-10">
      <span className="rounded-full bg-secondary px-4 py-1.5 text-sm font-bold text-secondary-foreground">{eyebrow}</span>
      <h1 className="mt-5 text-4xl font-black leading-tight md:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{text}</p>
    </section>
  );
}
