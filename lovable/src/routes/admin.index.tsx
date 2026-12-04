import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AdminHeading, adminHead, adminSections } from "@/components/admin/Shared";

export const Route = createFileRoute("/admin/")({
  head: () => adminHead("نمای کلی"),
  component: Dashboard,
});

function Dashboard() {
  return (
    <>
      <AdminHeading
        title="نمای کلی مدیریت"
        text="صفحهٔ موردنظر را برای مشاهدهٔ پیش‌نمایش انتخاب کنید."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {adminSections.slice(1).map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center justify-between gap-4 rounded-2xl bg-card p-6 font-bold hover:text-accent"
          >
            {label} <ArrowLeft className="size-5 text-accent" />
          </Link>
        ))}
      </div>
    </>
  );
}
