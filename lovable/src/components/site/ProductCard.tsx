import { Link } from "@tanstack/react-router";
import { ArrowUpLeft } from "lucide-react";
import type { Product } from "@/lib/data";

export function ProductCard({ p, heading: Heading = "h2" }: { p: Product; heading?: "h2" | "h3" }) {
  return (
    <article className="storefront-card group">
      <Link to="/products/$slug" params={{ slug: p.slug }}>
        <div className="relative overflow-hidden bg-muted">
          <img
            src={p.image}
            alt=""
            loading="lazy"
            className="aspect-[1.2] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="absolute end-2 bottom-2 grid size-8 place-items-center rounded-full bg-white/95 text-store-accent transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 sm:end-3 sm:bottom-3 sm:size-10"
          >
            <ArrowUpLeft className="size-4 sm:size-5" />
          </span>
        </div>
        <div className="p-3 sm:p-5">
          <p className="text-xs font-bold text-store-accent">{p.category}</p>
          <Heading className="mt-1 text-sm leading-6 font-extrabold sm:text-lg sm:leading-7">
            {p.name}
          </Heading>
          <p className="mt-1 text-xs leading-6 text-muted-foreground sm:text-sm">{p.short}</p>
        </div>
      </Link>
    </article>
  );
}
