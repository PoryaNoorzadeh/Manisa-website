import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { useState } from "react";
import {
  AdminError,
  AdminHeading,
  adminHead,
  cardClass,
  productImages,
  selectClass,
  useAdminAction,
} from "@/components/admin/Shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminCatalog } from "@/lib/admin-api";
import { can, type ProductInput } from "@/lib/admin-model";

export const Route = createFileRoute("/admin/products")({
  beforeLoad: ({ context }) => {
    if (!can(context.admin, "catalog.write")) throw notFound();
  },
  loader: () => adminCatalog(),
  head: () => adminHead("محصولات"),
  component: AdminProducts,
});

function AdminProducts() {
  const products = Route.useLoaderData();
  const [selection, setSelection] = useState<ProductInput | "new">();
  return (
    <>
      <AdminHeading
        title="مدیریت محصولات"
        action="افزودن محصول"
        onAction={() => setSelection("new")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((product) => (
          <article key={product.slug} className={cardClass + " flex items-start gap-4"}>
            <img src={product.image} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{product.name}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{product.short}</p>
              <p className="mt-2 text-sm text-accent">{product.visible ? "در کاتالوگ" : "پنهان"}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`ویرایش ${product.name}`}
              onClick={() => setSelection(product)}
            >
              <Pencil aria-hidden="true" />
            </Button>
          </article>
        ))}
      </div>
      <Dialog
        open={selection !== undefined}
        onOpenChange={(open) => {
          if (!open) setSelection(undefined);
        }}
      >
        {selection && (
          <ProductEditor
            key={selection === "new" ? "new" : selection.slug}
            entry={selection === "new" ? undefined : selection}
            close={() => setSelection(undefined)}
          />
        )}
      </Dialog>
    </>
  );
}

function ProductEditor({ entry, close }: { entry: ProductInput | undefined; close: () => void }) {
  const action = useAdminAction();
  const router = useRouter();
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{entry ? "ویرایش محصول" : "محصول جدید"}</DialogTitle>
      </DialogHeader>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const price = String(fields.get("price") ?? "");
          void action.run(
            {
              type: "product.save",
              entry: {
                slug: entry?.slug ?? String(fields.get("slug")),
                revision: entry?.revision ?? 0,
                name: String(fields.get("name")),
                short: String(fields.get("short")),
                description: String(fields.get("description")),
                category: String(fields.get("category")),
                image: fields.get("image") as ProductInput["image"],
                features: String(fields.get("features"))
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean),
                priceToman: price ? Number(price) : null,
                stock: Number(fields.get("stock")),
                visible: fields.has("visible"),
              },
            },
            async () => {
              await router.invalidate();
              close();
            },
          );
        }}
      >
        {!entry && (
          <label className="grid gap-2">
            شناسهٔ نشانی
            <Input
              name="slug"
              dir="ltr"
              placeholder="smart-switch"
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={100}
              required
            />
          </label>
        )}
        <label className="grid gap-2">
          نام محصول
          <Input name="name" required maxLength={120} defaultValue={entry?.name} />
        </label>
        <label className="grid gap-2">
          معرفی کوتاه
          <Input name="short" required maxLength={240} defaultValue={entry?.short} />
        </label>
        <label className="grid gap-2">
          توضیحات
          <Textarea
            name="description"
            rows={3}
            required
            maxLength={4000}
            defaultValue={entry?.description}
          />
        </label>
        <label className="grid gap-2">
          دسته‌بندی
          <Input name="category" required maxLength={90} defaultValue={entry?.category} />
        </label>
        <label className="grid gap-2">
          تصویر
          <select name="image" className={selectClass} defaultValue={entry?.image}>
            {productImages.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2">
          ویژگی‌ها، هر مورد در یک سطر
          <Textarea name="features" rows={3} defaultValue={entry?.features.join("\n")} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            قیمت داخلی (تومان)
            <Input
              name="price"
              type="number"
              dir="ltr"
              min={0}
              defaultValue={entry?.priceToman ?? ""}
            />
          </label>
          <label className="grid gap-2">
            موجودی داخلی
            <Input
              name="stock"
              type="number"
              dir="ltr"
              min={0}
              defaultValue={entry?.stock ?? 0}
              required
            />
          </label>
        </div>
        <label className="flex items-center gap-2">
          <input name="visible" type="checkbox" defaultChecked={entry?.visible} />
          نمایش در کاتالوگ
        </label>
        <AdminError text={action.error} />
        <Button type="submit" disabled={action.busy}>
          ذخیره
        </Button>
      </form>
    </DialogContent>
  );
}
