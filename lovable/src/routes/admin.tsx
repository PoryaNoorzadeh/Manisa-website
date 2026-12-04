import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { ArrowUpLeft } from "lucide-react";
import { AdminError, adminHead, adminSections, useAdminAction } from "@/components/admin/Shared";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { adminSession } from "@/lib/admin-api";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const { admin } = await adminSession();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  head: () => adminHead("مدیریت"),
  component: AdminShell,
});

function AdminShell() {
  const { admin } = Route.useRouteContext();
  const logout = useAdminAction();
  return (
    <div className="min-h-screen bg-background lg:pr-64">
      <aside className="bg-sidebar p-5 text-sidebar-foreground lg:fixed lg:inset-y-0 lg:right-0 lg:w-64">
        <Link to="/" className="inline-flex">
          <Logo light />
        </Link>
        <nav className="mt-5 flex flex-wrap gap-2 lg:flex-col" aria-label="ناوبری مدیریت">
          {adminSections
            .filter((section) => section.allowed(admin))
            .map(({ to, label }) => (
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
        <p className="font-bold">
          مدیریت مانیسا{" "}
          <bdi className="ms-2 text-sm font-medium text-muted-foreground">{admin.username}</bdi>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-accent">
            مشاهدهٔ سایت <ArrowUpLeft className="size-4" />
          </Link>
          <Button
            type="button"
            variant="outline"
            disabled={logout.busy}
            onClick={() =>
              void logout.run({ type: "logout" }, () => window.location.assign("/admin/login"))
            }
          >
            خروج
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-5 md:p-10">
        <AdminError text={logout.error} />
        <Outlet />
      </main>
    </div>
  );
}
