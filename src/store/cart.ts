"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string; // productId + variantId
  productId: string;
  variantId: string | null;
  slug: string;
  titleAr: string;
  titleEn: string;
  image: string | null;
  price: number; // USD
  freeShipping: boolean;
  color: string | null;
  size: string | null;
  quantity: number;
  maxStock: number;
};

type CartState = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "key" | "quantity">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, qty = 1) =>
        set((s) => {
          const key = `${line.productId}:${line.variantId ?? "-"}`;
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.key === key ? { ...l, quantity: Math.min(l.maxStock, l.quantity + qty) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, key, quantity: Math.min(line.maxStock, qty) }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(l.maxStock, qty)) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "doit-cart" },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.price * l.quantity, 0);
