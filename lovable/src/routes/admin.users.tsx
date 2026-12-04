import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  AdminError,
  AdminHeading,
  adminHead,
  cardClass,
  permissionLabels,
  selectClass,
  useAdminAction,
} from "@/components/admin/Shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { adminUsers } from "@/lib/admin-api";
import { permissions, type AdminAccount, type Permission } from "@/lib/admin-model";

export const Route = createFileRoute("/admin/users")({
  beforeLoad: ({ context }) => {
    if (!context.admin.superAdmin) throw notFound();
  },
  loader: () => adminUsers(),
  head: () => adminHead("مدیران و رویدادها"),
  component: AdminUsers,
});

const states = { active: "فعال", pending: "در انتظار فعال‌سازی", disabled: "غیرفعال" } as const;

function AdminUsers() {
  const { accounts, audit } = Route.useLoaderData();
  const [selection, setSelection] = useState<AdminAccount | "new">();
  const [invitation, setInvitation] = useState("");
  return (
    <>
      <AdminHeading
        title="مدیران و دسترسی‌ها"
        action="دعوت مدیر"
        onAction={() => {
          setInvitation("");
          setSelection("new");
        }}
      />
      {invitation && (
        <aside className={cardClass + " mb-5"}>
          <p>کد یک‌بارمصرف دعوت، معتبر تا ۲۴ ساعت</p>
          <output dir="ltr" className="my-3 block select-all break-all font-mono">
            {invitation}
          </output>
          <Button type="button" variant="outline" onClick={() => setInvitation("")}>
            پنهان کردن کد
          </Button>
        </aside>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {accounts.map((account) => (
          <section key={account.id} className={cardClass}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="break-all font-bold">
                <bdi>{account.username}</bdi>
              </h2>
              {!account.superAdmin && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelection(account)}
                >
                  ویرایش <span className="sr-only">{account.username}</span>
                </Button>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {account.superAdmin ? "مدیر اصلی" : "مدیر"} · {states[account.state]}
            </p>
            {!account.superAdmin && (
              <p className="mt-2 text-sm">
                {account.permissions.map((permission) => permissionLabels[permission]).join("، ") ||
                  "بدون سطح دسترسی"}
              </p>
            )}
          </section>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-black">رویدادهای اخیر</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[35rem] text-start text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3 text-start">زمان</th>
                <th className="p-3 text-start">مدیر</th>
                <th className="p-3 text-start">عملیات</th>
                <th className="p-3 text-start">شناسه</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((entry) => (
                <tr key={entry.id} className="border-b border-border">
                  <td className="p-3">
                    {new Intl.DateTimeFormat("fa-IR", {
                      dateStyle: "short",
                      timeStyle: "short",
                      timeZone: "Asia/Tehran",
                    }).format(entry.createdAt)}
                  </td>
                  <td className="p-3">
                    <bdi>{entry.actor ?? "سیستم"}</bdi>
                  </td>
                  <td className="p-3">
                    <bdi>{entry.action}</bdi>
                  </td>
                  <td className="p-3">
                    <bdi>{entry.subject}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Dialog
        open={selection !== undefined}
        onOpenChange={(open) => {
          if (!open) setSelection(undefined);
        }}
      >
        {selection && (
          <AccountEditor
            key={selection === "new" ? "new" : selection.id}
            account={selection === "new" ? undefined : selection}
            finish={(code) => {
              setInvitation(code ?? "");
              setSelection(undefined);
            }}
          />
        )}
      </Dialog>
    </>
  );
}

function AccountEditor({
  account,
  finish,
}: {
  account: AdminAccount | undefined;
  finish: (invitation?: string) => void;
}) {
  const action = useAdminAction();
  const router = useRouter();
  const pending = !account?.enrolled;
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{pending ? "دعوت مدیر" : "ویرایش دسترسی مدیر"}</DialogTitle>
      </DialogHeader>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const selected = fields.getAll("permission") as Permission[];
          const save = pending
            ? {
                type: "admin.invite" as const,
                username: account?.username ?? String(fields.get("username")),
                permissions: selected,
              }
            : {
                type: "admin.update" as const,
                id: account.id,
                revision: account.revision,
                state: fields.get("state") as "active" | "disabled",
                permissions: selected,
              };
          void action.run(save, async ({ invitation }) => {
            await router.invalidate();
            finish(invitation);
          });
        }}
      >
        {!account && (
          <label className="grid gap-2">
            نام کاربری
            <Input
              name="username"
              dir="ltr"
              minLength={3}
              maxLength={64}
              pattern="[a-zA-Z0-9][a-zA-Z0-9_.\-]{2,63}"
              required
            />
          </label>
        )}
        {account && (
          <p className="font-bold">
            <bdi>{account.username}</bdi>
          </p>
        )}
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-bold">سطح دسترسی</legend>
          {permissions.map((permission) => (
            <label key={permission} className="flex items-center gap-2">
              <input
                name="permission"
                type="checkbox"
                value={permission}
                defaultChecked={account?.permissions.includes(permission)}
              />
              {permissionLabels[permission]}
            </label>
          ))}
        </fieldset>
        {!pending && (
          <label className="grid gap-2">
            وضعیت
            <select name="state" className={selectClass} defaultValue={account.state}>
              <option value="active">فعال</option>
              <option value="disabled">غیرفعال</option>
            </select>
          </label>
        )}
        <AdminError text={action.error} />
        <Button type="submit" disabled={action.busy}>
          {pending ? "ایجاد کد دعوت" : "ذخیرهٔ دسترسی"}
        </Button>
        {account?.enrolled && (
          <Button
            type="button"
            variant="outline"
            disabled={action.busy}
            onClick={() => {
              if (
                !window.confirm(
                  "نشست‌ها، گذرواژه و کد دومرحله‌ای این مدیر بازنشانی می‌شوند. ادامه می‌دهید؟",
                )
              )
                return;
              void action.run(
                { type: "admin.reset", id: account.id, revision: account.revision },
                async ({ invitation }) => {
                  await router.invalidate();
                  finish(invitation);
                },
              );
            }}
          >
            بازنشانی ورود و دعوت مجدد
          </Button>
        )}
        {account?.state === "pending" && (
          <Button
            type="button"
            variant="outline"
            disabled={action.busy}
            onClick={() =>
              void action.run(
                {
                  type: "admin.update",
                  id: account.id,
                  revision: account.revision,
                  state: "disabled",
                  permissions: [],
                },
                async () => {
                  await router.invalidate();
                  finish();
                },
              )
            }
          >
            لغو دعوت
          </Button>
        )}
      </form>
    </DialogContent>
  );
}
