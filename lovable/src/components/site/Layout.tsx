import { Link } from "@tanstack/react-router";
import { ArrowUpLeft, Menu, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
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
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="sticky top-0 z-50 border-b border-store-line bg-background/95 backdrop-blur-xl"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-2 focus:z-10 focus:rounded-xl focus:bg-primary focus:p-3 focus:text-primary-foreground"
      >
        رفتن به محتوای اصلی
      </a>
      <div className="storefront-shell flex min-h-17 items-center justify-between gap-4 md:min-h-19">
        <Link to="/" aria-label="مانیسا، صفحهٔ خانه" className="rounded-md" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی">
          {nav.filter(({ to }) => to !== "/contact").map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/", includeSearch: false }}
              className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold text-muted-foreground transition hover:text-store-accent"
              activeProps={{ className: "bg-store-accent/8 !text-store-accent" }}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link
          to="/contact"
          activeOptions={{ includeSearch: false }}
          className="hidden min-h-11 items-center gap-2 rounded-xl border border-store-line px-4 text-sm font-bold text-store-accent transition hover:border-store-accent md:inline-flex"
          activeProps={{ className: "bg-store-accent/8" }}
        >
          تماس با ما <ArrowUpLeft aria-hidden="true" className="size-4" />
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="grid size-11 place-items-center rounded-xl border border-store-line bg-card text-store-accent md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="منوی سایت"
          aria-expanded={open}
          aria-controls="mobile-site-nav"
        >
          {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
        </button>
      </div>
      <nav
        id="mobile-site-nav"
        aria-label="ناوبری اصلی"
        hidden={!open}
        className="mx-4 mb-3 rounded-xl border border-store-line bg-card p-2 shadow-soft md:hidden"
      >
        {nav.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/", includeSearch: false }}
            onClick={() => setOpen(false)}
            className="block rounded-lg px-4 py-3 font-medium hover:bg-muted"
            activeProps={{ className: "bg-store-accent/8 text-store-accent" }}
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
    <footer className="storefront-dark mt-16 md:mt-24">
      <div className="storefront-shell grid gap-8 py-12 md:grid-cols-3 md:py-16">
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
