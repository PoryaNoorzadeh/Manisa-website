import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { toman, type Product } from "@/lib/data";

export function ProductCard({ p }: { p: Product }) {
  const { add } = useStore();
  return (
    <div className="group overflow-hidden rounded-[2rem] border border-border/60 bg-card p-3 transition hover:-translate-y-1 hover:shadow-soft">
      <Link to="/products/$slug" params={{ slug: p.slug }} className="block overflow-hidden rounded-[1.5rem] bg-muted">
        <img src={p.image} alt={p.name} loading="lazy" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="p-3">
        <span className="text-xs font-bold text-accent">{p.category}</span>
        <Link to="/products/$slug" params={{ slug: p.slug }}><h3 className="mt-1 text-lg font-extrabold">{p.name}</h3></Link>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{p.short}</p>
        <div className="mt-4 flex items-end justify-between">
          <div>
            {p.compareAt && <div className="text-xs text-muted-foreground line-through">{toman(p.compareAt)}</div>}
            <div className="font-extrabold">{toman(p.price)}</div>
          </div>
          <Button variant="presentation" onClick={() => { add(p.slug); toast.success("به سبد خرید اضافه شد"); }} className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground transition hover:bg-accent" aria-label="افزودن به سبد"><Plus className="size-5" /></Button>
        </div>
      </div>
    </div>
  );
}
