import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "./Logo";

const nav = [
  { to: "/", label: "خانه" },
  { to: "/products", label: "محصولات" },
  { to: "/blog", label: "بلاگ" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-border/60 bg-card/95 px-5 py-3 shadow-soft backdrop-blur-xl">
        <Link to="/" aria-label="مانیسا، صفحهٔ خانه" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی">
          {nav.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/", includeSearch: false }}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "bg-secondary !text-secondary-foreground" }}
            >
              {label}
            </Link>
          ))}
        </nav>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-8 focus:top-20 focus:rounded-xl focus:bg-primary focus:p-3 focus:text-primary-foreground"
        >
          رفتن به محتوای اصلی
        </a>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full bg-muted md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="منوی سایت"
          aria-expanded={open}
          aria-controls="mobile-site-nav"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <nav
        id="mobile-site-nav"
        aria-label="ناوبری اصلی"
        hidden={!open}
        className="mx-auto mt-2 max-w-7xl rounded-3xl border border-border bg-card p-3 shadow-soft md:hidden"
      >
        {nav.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/", includeSearch: false }}
            onClick={() => setOpen(false)}
            className="block rounded-2xl px-4 py-3 font-medium hover:bg-muted"
            activeProps={{ className: "bg-secondary text-secondary-foreground" }}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-night text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm leading-8 text-primary-foreground/75">
            مانیسا، طراحی تجهیزات و نرم‌افزار برای کنترل ساده‌تر خانه.
          </p>
        </div>
        <div>
          <h2 className="font-bold">دسترسی سریع</h2>
          <ul className="mt-4 space-y-3 text-primary-foreground/75">
            {nav.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className="hover:text-teal">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-bold">مشاوره و پشتیبانی</h2>
          <Link
            to="/contact"
            className="mt-4 inline-block text-primary-foreground/75 hover:text-teal"
          >
            راه‌های ارتباط با مانیسا
          </Link>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 py-6 text-center text-sm text-primary-foreground/65">
        © مانیسا. تمامی حقوق محفوظ است.
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function PageHero({ title, text }: { title: string; text: string }) {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-16 pb-10">
      <h1 className="text-4xl font-black leading-tight md:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{text}</p>
    </section>
  );
}
