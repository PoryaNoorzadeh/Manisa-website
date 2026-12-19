import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { mutateAdmin, type AdminMutation } from "@/lib/admin-api";
import { can, type AdminIdentity, type Permission } from "@/lib/admin-model";

export const adminSections = [
  { to: "/admin", label: "نمای کلی", allowed: () => true },
  { to: "/admin/products", label: "محصولات", allowed: (admin) => can(admin, "catalog.write") },
  { to: "/admin/posts", label: "محتوا و اخبار", allowed: (admin) => can(admin, "content.publish") },
  { to: "/admin/users", label: "مدیران و رویدادها", allowed: (admin) => admin.superAdmin },
  { to: "/admin/email", label: "ایمیل سازمانی", allowed: (admin) => admin.superAdmin },
  {
    to: "/admin/releases",
    label: "انتشار نسخه‌ها",
    allowed: (admin) => can(admin, "releases.upload") || can(admin, "releases.approve"),
  },
] as const satisfies readonly {
  to: string;
  label: string;
  allowed: (admin: AdminIdentity) => boolean;
}[];

export const permissionLabels: Record<Permission, string> = {
  "catalog.write": "مدیریت کاتالوگ",
  "content.publish": "مدیریت و انتشار محتوا",
  "releases.upload": "ثبت نسخه و بارگذاری فایل",
  "releases.approve": "انتشار، توقف و لغو نسخه",
};

export const productImages = [
  { value: "/images/switch.jpg", label: "کلید هوشمند" },
  { value: "/images/hub.jpg", label: "هاب مرکزی" },
  { value: "/images/app.jpg", label: "اپلیکیشن" },
  { value: "/images/hero.jpg", label: "خانهٔ هوشمند" },
] as const;

export const selectClass = "min-h-10 rounded-xl border border-input bg-card px-3 py-2";
export const cardClass = "rounded-2xl border border-border bg-card p-5";

export function AdminHeading({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black">{title}</h1>
        {text && <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>}
      </div>
      {action && (
        <Button type="button" onClick={onAction} className="rounded-xl" size="lg">
          <Plus aria-hidden="true" /> {action}
        </Button>
      )}
    </div>
  );
}

export function AdminError({ text }: { text: string }) {
  return text ? (
    <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
      {text}
    </p>
  ) : null;
}

type MutationOk = Extract<Awaited<ReturnType<typeof mutateAdmin>>, { ok: true }>["data"];

export function useAdminAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(entry: AdminMutation, success: (value: MutationOk) => void | Promise<void>) {
    setBusy(true);
    setError("");
    try {
      const result = await mutateAdmin({ data: entry });
      if (result.ok) await success(result.data);
      else setError(result.error);
    } catch {
      setError("ارتباط با پنل برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}

export function adminHead(title: string) {
  return {
    meta: [{ title: `${title} | مدیریت مانیسا` }, { name: "robots", content: "noindex, nofollow" }],
  };
}
