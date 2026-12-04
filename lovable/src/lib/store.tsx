import { createContext, useContext, useState, type ReactNode } from "react";
import { products, type Product } from "./data";

type Line = { slug: string; qty: number };
type Role = "super_admin" | "admin" | "user";
type Ctx = {
  lines: (Line & { product: Product })[]; count: number; total: number;
  add: (slug: string) => void; setQty: (slug: string, q: number) => void; clear: () => void;
  user: { phone: string; role: Role } | null; login: (phone: string) => void; logout: () => void;
};
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Line[]>([]);
  const [user, setUser] = useState<Ctx["user"]>(null);
  const lines = raw.flatMap((l) => { const p = products.find((x) => x.slug === l.slug); return p ? [{ ...l, product: p }] : []; });
  const value: Ctx = {
    lines, count: lines.reduce((a, l) => a + l.qty, 0), total: lines.reduce((a, l) => a + l.qty * l.product.price, 0),
    add: (slug) => setRaw((r) => r.some((l) => l.slug === slug) ? r.map((l) => l.slug === slug ? { ...l, qty: l.qty + 1 } : l) : [...r, { slug, qty: 1 }]),
    setQty: (slug, q) => setRaw((r) => q <= 0 ? r.filter((l) => l.slug !== slug) : r.map((l) => l.slug === slug ? { ...l, qty: q } : l)),
    clear: () => setRaw([]),
    user, login: (phone) => setUser({ phone, role: "super_admin" }), logout: () => setUser(null),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error("no store"); return c; };
