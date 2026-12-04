import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Cpu, Smartphone } from "lucide-react";
import { AdminHeading, adminHead } from "@/components/admin/Shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Release = {
  id: string;
  kind: "firmware" | "software";
  target: string;
  version: string;
  notes: string;
  filename?: string;
};

const kinds = [
  { value: "firmware", label: "تجهیزات", icon: Cpu },
  { value: "software", label: "اپلیکیشن", icon: Smartphone },
] as const;

const samples: Release[] = [
  {
    id: "switch",
    kind: "firmware",
    target: "کلید هوشمند ۹ خروجی",
    version: "2.4.1",
    notes: "نمونهٔ توضیحات تغییرات تجهیزات.",
  },
  {
    id: "app",
    kind: "software",
    target: "اپلیکیشن اندروید",
    version: "4.0.2",
    notes: "نمونهٔ توضیحات تغییرات اپلیکیشن.",
  },
];

export const Route = createFileRoute("/admin/releases")({
  head: () => adminHead("نسخه‌ها و به‌روزرسانی"),
  component: Releases,
});

function Releases() {
  const [kind, setKind] = useState<Release["kind"]>("firmware");
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(samples);

  function addDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const target = String(fields.get("target") ?? "").trim();
    const version = String(fields.get("version") ?? "").trim();
    const notes = String(fields.get("notes") ?? "").trim();
    const file = fields.get("file");
    const filename = file instanceof File ? file.name : "";
    if (!target || !version) return;
    const draft = {
      id: crypto.randomUUID(),
      kind,
      target,
      version,
      notes,
      ...(filename && { filename }),
    };
    setList((current) => [...current, draft]);
    setOpen(false);
  }

  return (
    <>
      <AdminHeading
        title="نسخه‌ها و به‌روزرسانی"
        text="پیش‌نمایش آماده‌سازی نسخهٔ جدید برای تجهیزات یا اپلیکیشن."
        action="پیش‌نویس نسخه"
        onAction={() => setOpen(true)}
      />
      <div
        className="mb-7 inline-flex flex-wrap gap-1 rounded-xl bg-card p-1"
        role="group"
        aria-label="نوع نسخه"
      >
        {kinds.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            type="button"
            variant={kind === value ? "default" : "ghost"}
            aria-pressed={kind === value}
            onClick={() => setKind(value)}
          >
            <Icon aria-hidden="true" /> {label}
          </Button>
        ))}
      </div>
      <div className="space-y-4">
        {list
          .filter((entry) => entry.kind === kind)
          .map((entry) => (
            <article key={entry.id} className="rounded-2xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold">{entry.target}</h2>
                <span
                  className="rounded-full bg-secondary px-4 py-1.5 font-mono text-sm text-secondary-foreground"
                  dir="ltr"
                >
                  v{entry.version}
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{entry.notes}</p>
              {entry.filename && (
                <p className="mt-3 break-all text-sm">
                  فایل انتخاب‌شده: <bdi>{entry.filename}</bdi>
                </p>
              )}
            </article>
          ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>پیش‌نویس نسخه</DialogTitle>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={addDraft}>
            <label className="grid gap-2">
              مدل دستگاه یا نام اپلیکیشن
              <Input name="target" required maxLength={100} />
            </label>
            <label className="grid gap-2">
              شمارهٔ نسخه
              <Input name="version" placeholder="2.5.0" required maxLength={40} dir="ltr" />
            </label>
            <label className="grid gap-2">
              توضیحات نسخه
              <Textarea name="notes" maxLength={1000} />
            </label>
            <label className="grid gap-2 text-sm">
              فایل نمونه (فقط نام فایل)
              <input type="file" name="file" className="max-w-full" />
            </label>
            <Button type="submit">ذخیرهٔ پیش‌نویس نمایشی</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
