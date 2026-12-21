"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Check, Gift, Minus, Plus, ShoppingBag, Star, Truck } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { cn, discountPercent } from "@/lib/utils";
import { useCart } from "@/store/cart";
import type { ProductDTO } from "@/lib/queries";
import Price from "./Price";

export default function ProductBuy({ p }: { p: ProductDTO }) {
  const t = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const add = useCart((s) => s.add);

  const [imgIdx, setImgIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const variants = p.variants ?? [];
  const colors = useMemo(() => Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[], [variants]);
  const sizes = useMemo(() => Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[], [variants]);
  const [color, setColor] = useState<string | null>(colors[0] ?? null);
  const [size, setSize] = useState<string | null>(sizes[0] ?? null);

  const variant = variants.find((v) => (v.color ?? null) === color && (v.size ?? null) === size) ?? null;
  const stock = variant ? variant.stock : p.stock;
  const needsOptions = (colors.length > 0 && !color) || (sizes.length > 0 && !size);
  const off = discountPercent(p.price, p.compareAt);
  const title = locale === "ar" ? p.titleAr : p.titleEn;
  const desc = locale === "ar" ? p.descriptionAr : p.descriptionEn;

  function addToCart(goCheckout = false) {
    if (needsOptions || stock <= 0) return;
    add(
      {
        productId: p.id,
        variantId: variant?.id ?? null,
        slug: p.slug,
        titleAr: p.titleAr,
        titleEn: p.titleEn,
        image: p.images[0] ?? null,
        price: p.price,
        freeShipping: p.freeShipping,
        color,
        size,
        maxStock: stock,
      },
      qty,
    );
    if (goCheckout) router.push("/checkout");
    else {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {/* Gallery */}
      <div>
        <div
          className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-xl bg-white shadow-card"
          onClick={() => setZoom((z) => !z)}
        >
          {p.images[imgIdx] && (
            <Image
              src={p.images[imgIdx]}
              alt={title}
              fill
              priority
              sizes="(max-width:768px) 100vw, 50vw"
              className={cn("object-cover transition duration-300", zoom && "scale-150 cursor-zoom-out")}
            />
          )}
          {off > 0 && (
            <span className="absolute start-3 top-3 rounded bg-gold px-2 py-1 text-sm font-black text-navy">
              {t("off", { percent: off })}
            </span>
          )}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {p.images.slice(0, 10).map((src, i) => (
            <button
              key={src}
              onClick={() => {
                setImgIdx(i);
                setZoom(false);
              }}
              className={cn(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2",
                i === imgIdx ? "border-gold" : "border-transparent",
              )}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div>
        <h1 className="text-2xl font-black text-navy">{title}</h1>
        <div className="mt-2 flex items-center gap-1 text-sm text-slate-500">
          <Star size={16} className="fill-gold text-gold" />
          {p.ratingAvg.toFixed(1)} ({p.ratingCount})
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <Price usd={p.price} className="text-3xl font-black text-navy" />
          {p.compareAt && <Price usd={p.compareAt} className="text-lg text-slate-400 line-through" />}
        </div>

        <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-gold-dark">
          <Gift size={16} /> {t("points", { count: p.pointsReward })}
        </p>

        {colors.length > 0 && (
          <div className="mt-5">
            <div className="label">{t("color")}: {color}</div>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-semibold",
                    c === color ? "border-navy bg-navy text-white" : "border-slate-300 text-navy hover:border-navy",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {sizes.length > 0 && (
          <div className="mt-4">
            <div className="label">{t("size")}: {size}</div>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={cn(
                    "min-w-11 rounded-lg border px-3 py-1.5 text-sm font-semibold",
                    s === size ? "border-navy bg-navy text-white" : "border-slate-300 text-navy hover:border-navy",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className={cn("mt-4 text-sm font-bold", stock > 0 ? "text-emerald-600" : "text-red-600")}>
          {stock <= 0 ? t("outOfStock") : stock <= 5 ? t("onlyLeft", { count: stock }) : t("inStock")}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-slate-300">
            <button className="p-2.5" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-">
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-bold">{qty}</span>
            <button className="p-2.5" onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))} aria-label="+">
              <Plus size={16} />
            </button>
          </div>
          <button className="btn-primary flex-1" disabled={stock <= 0 || needsOptions} onClick={() => addToCart(false)}>
            {added ? <Check size={18} /> : <ShoppingBag size={18} />}
            {added ? "✓" : t("addToCart")}
          </button>
        </div>
        <button className="btn-gold mt-3 w-full" disabled={stock <= 0 || needsOptions} onClick={() => addToCart(true)}>
          {t("buyNow")}
        </button>

        <div className="mt-5 space-y-2 rounded-xl bg-white p-4 text-sm text-slate-600 shadow-card">
          <p className="flex items-center gap-2">
            <Truck size={16} className="text-navy" /> {t("shipEstimate")}
            {p.freeShipping && <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">FREE</span>}
          </p>
          <p>{t("returnPolicy")}</p>
        </div>

        {desc && (
          <div className="mt-5">
            <h2 className="mb-1 font-extrabold text-navy">{t("description")}</h2>
            <p className="leading-7 text-slate-700">{desc}</p>
          </div>
        )}
      </div>
    </div>
  );
}
