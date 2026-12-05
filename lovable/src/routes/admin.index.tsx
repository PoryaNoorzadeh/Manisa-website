import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AdminHeading, adminHead, adminSections, cardClass } from "@/components/admin/Shared";

export const Route = createFileRoute("/admin/")({
  head: () => adminHead("نمای کلی"),
  component: Dashboard,
});

function Dashboard() {
  const { admin } = Route.useRouteContext();
  const sections = adminSections.slice(1).filter((section) => section.allowed(admin));
  return (
    <>
      <AdminHeading title="نمای کلی مدیریت" />
      {sections.length === 0 && (
        <p className="text-muted-foreground">دسترسی دیگری برای این حساب تعریف نشده است.</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={
              cardClass + " flex items-center justify-between gap-4 font-bold hover:text-accent"
            }
          >
            {label} <ArrowLeft className="size-5 text-accent" />
          </Link>
        ))}
      </div>
    </>
  );
}
