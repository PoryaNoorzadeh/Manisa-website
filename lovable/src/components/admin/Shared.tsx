import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const adminSections = [
  { to: "/admin", label: "نمای کلی" },
  { to: "/admin/products", label: "محصولات" },
  { to: "/admin/posts", label: "محتوا و اخبار" },
  { to: "/admin/users", label: "مدیران" },
  { to: "/admin/releases", label: "نسخه‌ها و به‌روزرسانی" },
] as const;

export function AdminHeading({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
      </div>
      {action && (
        <Button type="button" onClick={onAction} className="rounded-xl" size="lg">
          <Plus aria-hidden="true" /> {action}
        </Button>
      )}
    </div>
  );
}

export function adminHead(title: string) {
  return {
    meta: [
      { title: `${title} | پیش‌نمایش مدیریت مانیسا` },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}
