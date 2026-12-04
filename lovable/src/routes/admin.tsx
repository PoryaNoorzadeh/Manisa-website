import { createFileRoute, Link, notFound, Outlet } from "@tanstack/react-router";
import { ArrowUpLeft } from "lucide-react";
import { adminHead, adminSections } from "@/components/admin/Shared";
import { Logo } from "@/components/site/Logo";

export const Route = createFileRoute("/admin")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound({ routeId: "__root__" });
  },
  head: () => adminHead("مدیریت"),
  component: AdminShell,
});

function AdminShell() {
  return (
    <div className="min-h-screen bg-background lg:pr-64">
      <aside className="bg-sidebar p-5 text-sidebar-foreground lg:fixed lg:inset-y-0 lg:right-0 lg:w-64">
        <Link to="/" className="inline-flex">
          <Logo light />
        </Link>
        <nav className="mt-5 flex flex-wrap gap-2 lg:flex-col" aria-label="ناوبری پیش‌نمایش مدیریت">
          {adminSections.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="rounded-xl px-3 py-2 text-sm transition hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-primary" }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card p-5 md:px-10">
        <p className="font-bold">پیش‌نمایش مدیریت مانیسا</p>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-accent">
          مشاهدهٔ سایت <ArrowUpLeft className="size-4" />
        </Link>
      </header>
      <p className="bg-secondary px-5 py-3 text-sm leading-6 text-secondary-foreground md:px-10">
        داده‌ها نمونه هستند. تغییرات فقط در صفحهٔ فعلی و تا زمان خروج از آن نگه داشته می‌شوند.
      </p>
      <main className="mx-auto max-w-7xl p-5 md:p-10">
        <Outlet />
      </main>
    </div>
  );
}
