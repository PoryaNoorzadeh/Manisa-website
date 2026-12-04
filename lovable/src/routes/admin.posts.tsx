import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { AdminHeading, adminHead } from "@/components/admin/Shared";
import { posts, images, type Post } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/posts")({
  head: () => adminHead("محتوا و اخبار"),
  component: Posts,
});

function Posts() {
  const [list, setList] = useState(posts);
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Post | null>(null);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get("title") ?? "").trim();
    const content = String(fields.get("content") ?? "").trim();
    if (!title || !content) return;
    if (edit) {
      setList((current) =>
        current.map((entry) => (entry.slug === edit.slug ? { ...entry, title, content } : entry)),
      );
    } else {
      const entry = {
        slug: crypto.randomUUID(),
        title,
        content,
        category: "پیش‌نویس",
        excerpt: "",
        image: images.hero,
      };
      setList((current) => [...current, entry]);
    }
    setOpen(false);
    toast.success("پیش‌نویس نمایشی ذخیره شد");
  }

  return (
    <>
      <AdminHeading
        title="محتوا و اخبار"
        text="پیش‌نمایش تهیهٔ پیش‌نویس برای بلاگ مانیسا."
        action="پیش‌نویس جدید"
        onAction={() => {
          setEdit(null);
          setOpen(true);
        }}
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((post) => (
          <article key={post.slug} className="overflow-hidden rounded-2xl bg-card">
            <img src={post.image} alt="" className="aspect-video w-full object-cover" />
            <div className="flex items-start gap-3 p-5">
              <div className="flex-1">
                <p className="text-xs text-accent">{post.category}</p>
                <h2 className="mt-2 font-bold">{post.title}</h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`ویرایش ${post.title}`}
                onClick={() => {
                  setEdit(post);
                  setOpen(true);
                }}
              >
                <Pencil aria-hidden="true" />
              </Button>
            </div>
          </article>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{edit ? "ویرایش مطلب" : "پیش‌نویس جدید"}</DialogTitle>
          </DialogHeader>
          <form key={edit?.slug ?? "new"} className="grid gap-4" onSubmit={save}>
            <label className="grid gap-2">
              عنوان مطلب
              <Input name="title" defaultValue={edit?.title} required maxLength={150} />
            </label>
            <label className="grid gap-2">
              متن مطلب
              <Textarea name="content" defaultValue={edit?.content} rows={6} required />
            </label>
            <Button type="submit">ذخیرهٔ پیش‌نویس نمایشی</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
