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
import { adminPosts } from "@/lib/admin-api";
import { can, type PostInput } from "@/lib/admin-model";

export const Route = createFileRoute("/admin/posts")({
  beforeLoad: ({ context }) => {
    if (!can(context.admin, "content.publish")) throw notFound();
  },
  loader: () => adminPosts(),
  head: () => adminHead("محتوا و اخبار"),
  component: AdminPosts,
});

function AdminPosts() {
  const posts = Route.useLoaderData();
  const [selection, setSelection] = useState<PostInput | "new">();
  return (
    <>
      <AdminHeading
        title="محتوا و اخبار"
        action="افزودن مطلب"
        onAction={() => setSelection("new")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className={cardClass + " flex items-start gap-4"}>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{post.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {post.category} · {post.visible ? "منتشرشده" : "پیش‌نویس"}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`ویرایش ${post.title}`}
              onClick={() => setSelection(post)}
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
          <PostEditor
            key={selection === "new" ? "new" : selection.slug}
            entry={selection === "new" ? undefined : selection}
            close={() => setSelection(undefined)}
          />
        )}
      </Dialog>
    </>
  );
}

function PostEditor({ entry, close }: { entry: PostInput | undefined; close: () => void }) {
  const action = useAdminAction();
  const router = useRouter();
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{entry ? "ویرایش مطلب" : "مطلب جدید"}</DialogTitle>
      </DialogHeader>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          void action.run(
            {
              type: "post.save",
              entry: {
                slug: entry?.slug ?? String(fields.get("slug")),
                revision: entry?.revision ?? 0,
                title: String(fields.get("title")),
                excerpt: String(fields.get("excerpt")),
                content: String(fields.get("content")),
                category: String(fields.get("category")),
                image: fields.get("image") as PostInput["image"],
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
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={100}
              required
            />
          </label>
        )}
        <label className="grid gap-2">
          عنوان
          <Input name="title" required maxLength={150} defaultValue={entry?.title} />
        </label>
        <label className="grid gap-2">
          خلاصه
          <Textarea
            name="excerpt"
            rows={2}
            required
            maxLength={320}
            defaultValue={entry?.excerpt}
          />
        </label>
        <label className="grid gap-2">
          متن مطلب
          <Textarea
            name="content"
            rows={7}
            required
            maxLength={30000}
            defaultValue={entry?.content}
          />
        </label>
        <label className="grid gap-2">
          دسته‌بندی
          <Input name="category" required maxLength={90} defaultValue={entry?.category} />
        </label>
        <label className="grid gap-2">
          تصویر
          <select
            name="image"
            className={selectClass}
            defaultValue={entry?.image ?? "/images/hero.jpg"}
          >
            {productImages.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input name="visible" type="checkbox" defaultChecked={entry?.visible} />
          انتشار در بلاگ
        </label>
        <AdminError text={action.error} />
        <Button type="submit" disabled={action.busy}>
          ذخیره
        </Button>
      </form>
    </DialogContent>
  );
}
