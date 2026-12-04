import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { Product } from "@/lib/data";

export function ProductCard({ p }: { p: Product }) {
  return (
    <article className="group rounded-[2rem] border border-border/60 bg-card p-3 transition hover:shadow-soft">
      <Link to="/products/$slug" params={{ slug: p.slug }} className="block rounded-[1.5rem]">
        <div className="overflow-hidden rounded-[1.5rem] bg-muted">
          <img
            src={p.image}
            alt=""
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div className="p-3">
          <span className="text-xs font-bold text-accent">{p.category}</span>
          <h3 className="mt-1 text-lg font-extrabold">{p.name}</h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{p.short}</p>
          <span
            aria-hidden="true"
            className="mt-4 flex items-center gap-2 text-sm font-bold text-accent"
          >
            جزئیات محصول <ArrowLeft className="size-4" />
          </span>
        </div>
      </Link>
    </article>
  );
}
