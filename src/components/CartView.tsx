"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cartSubtotal, useCart } from "@/store/cart";
import { computeShipping } from "@/lib/pricing";
import Price from "./Price";

export type ShipSettings = { freeShippingThresholdUsd: number; flatShippingUsd: number };

export function useCartTotals(settings: ShipSettings) {
  const lines = useCart((s) => s.lines);
  const subtotal = cartSubtotal(lines);
  const shipping = computeShipping(subtotal, lines.length > 0 && lines.every((l) => l.freeShipping), settings);
  return { lines, subtotal, shipping, total: subtotal + shipping };
}

export default function CartView({ settings }: { settings: ShipSettings }) {
  const t = useTranslations("cart");
  const locale = useLocale();
  const { setQty, remove } = useCart();
  const { lines, subtotal, shipping, total } = useCartTotals(settings);
  const remaining = settings.freeShippingThresholdUsd - subtotal;
  const progress = Math.min(100, (subtotal / settings.freeShippingThresholdUsd) * 100);

  if (lines.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="mb-4 text-lg font-bold text-navy">{t("empty")}</p>
        <Link href="/products" className="btn-primary">{t("continue")}</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        <div className="card p-4">
          <p className="mb-2 text-sm font-bold text-navy">
            {remaining > 0 ? (
              <>
                {t("addForFree", { amount: "" })} <Price usd={remaining} className="text-gold-dark" />
              </>
            ) : (
              t("freeUnlocked")
            )}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {lines.map((l) => (
          <div key={l.key} className="card flex gap-3 p-3">
            <Link href={`/products/${l.slug}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-silver">
              {l.image && <Image src={l.image} alt="" fill sizes="96px" className="object-cover" />}
            </Link>
            <div className="flex flex-1 flex-col">
              <Link href={`/products/${l.slug}`} className="line-clamp-2 font-bold text-navy">
                {locale === "ar" ? l.titleAr : l.titleEn}
              </Link>
              <p className="text-xs text-slate-500">{[l.color, l.size].filter(Boolean).join(" • ")}</p>
              <Price usd={l.price} className="mt-1 font-black text-navy" />
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center rounded-lg border border-slate-300">
                  <button className="p-2" onClick={() => setQty(l.key, l.quantity - 1)} aria-label="-">
                    <Minus size={14} />
                  </button>
                  <span className="w-7 text-center text-sm font-bold">{l.quantity}</span>
                  <button className="p-2" onClick={() => setQty(l.key, l.quantity + 1)} aria-label="+">
                    <Plus size={14} />
                  </button>
                </div>
                <button onClick={() => remove(l.key)} className="flex items-center gap-1 text-sm text-red-600">
                  <Trash2 size={15} /> {t("remove")}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="card h-fit space-y-3 p-5">
        <div className="flex justify-between text-sm"><span>{t("subtotal")}</span><Price usd={subtotal} className="font-bold" /></div>
        <div className="flex justify-between text-sm">
          <span>{t("shipping")}</span>
          {shipping === 0 ? <span className="font-bold text-emerald-600">{t("free")}</span> : <Price usd={shipping} className="font-bold" />}
        </div>
        <hr />
        <div className="flex justify-between text-lg"><span className="font-extrabold text-navy">{t("total")}</span><Price usd={total} className="font-black text-navy" /></div>
        <Link href="/checkout" className="btn-gold w-full">{t("checkout")}</Link>
        <Link href="/products" className="btn-outline w-full">{t("continue")}</Link>
      </aside>
    </div>
  );
}
