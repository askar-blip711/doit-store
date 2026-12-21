import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { discountPercent } from "@/lib/utils";
import type { ProductDTO } from "@/lib/queries";
import Price from "./Price";

// Sync component: usable from both server pages and client lists (infinite scroll).
export default function ProductCard({ p }: { p: ProductDTO }) {
  const locale = useLocale();
  const t = useTranslations("product");
  const off = discountPercent(p.price, p.compareAt);
  const title = locale === "ar" ? p.titleAr : p.titleEn;

  return (
    <Link href={`/products/${p.slug}`} className="card group block overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/5] overflow-hidden bg-silver">
        {p.images[0] && (
          <Image
            src={p.images[0]}
            alt={title}
            fill
            sizes="(max-width:768px) 50vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        {off > 0 && (
          <span className="absolute start-2 top-2 rounded bg-gold px-2 py-0.5 text-xs font-black text-navy">
            {t("off", { percent: off })}
          </span>
        )}
        {p.stock === 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-navy/80 py-1 text-center text-xs font-bold text-white">
            {t("outOfStock")}
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold text-navy">{title}</h3>
        <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <Star size={12} className="fill-gold text-gold" />
          {p.ratingAvg.toFixed(1)} ({p.ratingCount})
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <Price usd={p.price} className="text-base font-black text-navy" />
          {p.compareAt && <Price usd={p.compareAt} className="text-xs text-slate-400 line-through" />}
        </div>
      </div>
    </Link>
  );
}
