import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { AdminHeading, adminHead } from "@/components/admin/Shared";
import { images, products, type Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogHeader } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/products")({
  head: () => adminHead("محصولات"),
  component: AdminProducts,
});

function AdminProducts() {
  const [list, setList] = useState(products);
  const [edit, setEdit] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const short = String(fields.get("short") ?? "").trim();
    if (!name || !short) return;
    if (edit) {
      setList((current) =>
        current.map((entry) => (entry.slug === edit.slug ? { ...entry, name, short } : entry)),
      );
    } else {
      const entry = {
        slug: crypto.randomUUID(),
        name,
        short,
        category: "نمونه",
        image: images.switch,
        description: short,
        features: [],
      };
      setList((current) => [...current, entry]);
    }
    setOpen(false);
    toast.success("تغییر در فهرست نمایشی ثبت شد");
  }

  return (
    <>
      <AdminHeading
        title="مدیریت محصولات"
        text="پیش‌نمایش ویرایش نام و معرفی محصولات کاتالوگ."
        action="محصول نمونهٔ جدید"
        onAction={() => {
          setEdit(null);
          setOpen(true);
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((product) => (
          <article key={product.slug} className="flex items-start gap-4 rounded-2xl bg-card p-5">
            <img src={product.image} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{product.name}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{product.short}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`ویرایش ${product.name}`}
              onClick={() => {
                setEdit(product);
                setOpen(true);
              }}
            >
              <Pencil aria-hidden="true" />
            </Button>
          </article>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{edit ? "ویرایش محصول" : "محصول نمونهٔ جدید"}</DialogTitle>
          </DialogHeader>
          <form key={edit?.slug ?? "new"} onSubmit={save} className="grid gap-4">
            <label className="grid gap-2">
              نام محصول
              <Input name="name" required maxLength={100} defaultValue={edit?.name} />
            </label>
            <label className="grid gap-2">
              معرفی کوتاه
              <Input name="short" required maxLength={160} defaultValue={edit?.short} />
            </label>
            <Button type="submit">ذخیرهٔ نمایشی</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
