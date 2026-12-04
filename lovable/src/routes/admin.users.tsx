import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Shield } from "lucide-react";
import { AdminHeading, adminHead } from "@/components/admin/Shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/users")({
  head: () => adminHead("مدیران"),
  component: Users,
});

const roles = ["مدیر محتوا", "مدیر کاتالوگ", "مدیر انتشار"];

function Users() {
  const [list, setList] = useState([
    { id: "super", name: "مدیر اصلی نمونه", role: "سوپرادمین" },
    { id: "editor", name: "مدیر نمونهٔ محتوا", role: "مدیر محتوا" },
  ]);
  const [open, setOpen] = useState(false);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const role = String(fields.get("role") ?? "");
    if (!name || !roles.includes(role)) return;
    const entry = { id: crypto.randomUUID(), name, role };
    setList((current) => [...current, entry]);
    setOpen(false);
  }

  return (
    <>
      <AdminHeading
        title="مدیران و نقش‌ها"
        text="پیش‌نمایش تعریف نقش برای مدیران مانیسا."
        action="مدیر نمونهٔ جدید"
        onAction={() => setOpen(true)}
      />
      <div className="grid gap-4">
        {list.map(({ id, name, role }) => (
          <div key={id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5">
            <Shield aria-hidden="true" className="size-6 text-accent" />
            <h2 className="min-w-0 flex-1 font-bold">{name}</h2>
            <span className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
              {role}
            </span>
          </div>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>مدیر نمونهٔ جدید</DialogTitle>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={add}>
            <label className="grid gap-2">
              نام نمایشی
              <Input required name="name" maxLength={80} />
            </label>
            <label className="grid gap-2">
              نقش
              <select name="role" className="rounded-xl border border-input bg-card p-2">
                {roles.map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </label>
            <Button type="submit">افزودن مدیر نمونه</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
