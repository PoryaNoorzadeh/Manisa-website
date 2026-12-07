import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { ArrowUpLeft, Mail } from "lucide-react";
import { useState } from "react";
import {
  AdminError,
  AdminHeading,
  adminHead,
  cardClass,
  useAdminAction,
} from "@/components/admin/Shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminWebmail } from "@/lib/admin-api";

export const Route = createFileRoute("/admin/email")({
  beforeLoad: ({ context }) => {
    if (!context.admin.superAdmin) throw notFound();
  },
  loader: () => adminWebmail(),
  head: () => adminHead("ایمیل سازمانی"),
  component: OrganizationEmail,
});

function OrganizationEmail() {
  const url = Route.useLoaderData();
  const router = useRouter();
  const action = useAdminAction();
  const [saved, setSaved] = useState(false);

  function save(value: string) {
    setSaved(false);
    void action.run({ type: "webmail.save", url: value }, async () => {
      await router.invalidate();
      setSaved(true);
    });
  }

  return (
    <>
      <AdminHeading title="ایمیل سازمانی" />
      {url && (
        <section className={cardClass + " mb-5 flex flex-wrap items-center justify-between gap-4"}>
          <div className="flex items-center gap-3">
            <Mail aria-hidden="true" className="size-6 shrink-0 text-accent" />
            <div className="min-w-0">
              <h2 className="font-bold">صندوق ورودی</h2>
              <p className="break-all text-sm text-muted-foreground" dir="ltr">
                {new URL(url).host}
              </p>
            </div>
          </div>
          <Button asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              باز کردن وب‌میل <ArrowUpLeft aria-hidden="true" />
            </a>
          </Button>
        </section>
      )}
      <form
        className={cardClass + " grid max-w-2xl gap-4"}
        onChange={() => setSaved(false)}
        onSubmit={(event) => {
          event.preventDefault();
          save(String(new FormData(event.currentTarget).get("url") ?? ""));
        }}
      >
        <label className="grid gap-2 font-bold">
          نشانی وب‌میل سازمان
          <Input
            key={url}
            name="url"
            type="url"
            dir="ltr"
            maxLength={512}
            defaultValue={url}
            placeholder="https://webmail.example.com"
            aria-describedby="webmail-help"
            required
          />
        </label>
        <p id="webmail-help" className="text-sm leading-6 text-muted-foreground">
          نشانی ورود سرویس ایمیل را وارد کنید. ورود به حساب ایمیل و مشاهدهٔ پیام‌ها در همان سرویس
          انجام می‌شود.
        </p>
        <AdminError text={action.error} />
        {saved && (
          <p role="status" className="text-sm text-accent">
            تنظیمات ذخیره شد.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={action.busy}>
            ذخیرهٔ نشانی
          </Button>
          {url && (
            <Button type="button" variant="outline" disabled={action.busy} onClick={() => save("")}>
              برداشتن نشانی
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
