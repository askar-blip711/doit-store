"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

type Cat = { slug: string; nameAr: string; nameEn: string };

export default function CatalogFilters({
  categories,
  current,
}: {
  categories: Cat[];
  current: Record<string, string>;
}) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const router = useRouter();
  const [v, setV] = useState({
    q: current.q ?? "",
    category: current.category ?? "",
    min: current.min ?? "",
    max: current.max ?? "",
    sale: current.sale === "1",
    free: current.free === "1",
    sort: current.sort ?? "newest",
  });

  function apply(e?: React.FormEvent) {
    e?.preventDefault();
    const sp = new URLSearchParams();
    if (v.q) sp.set("q", v.q);
    if (v.category) sp.set("category", v.category);
    if (v.min) sp.set("min", v.min);
    if (v.max) sp.set("max", v.max);
    if (v.sale) sp.set("sale", "1");
    if (v.free) sp.set("free", "1");
    if (v.sort && v.sort !== "newest") sp.set("sort", v.sort);
    const qs = sp.toString();
    router.push(`/products${qs ? `?${qs}` : ""}`);
  }

  return (
    <form onSubmit={apply} className="card space-y-4 p-4">
      <div>
        <label className="label">{t("category")}</label>
        <select className="input" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>
          <option value="">{t("allCategories")}</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {locale === "ar" ? c.nameAr : c.nameEn}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">{t("minPrice")}</label>
          <input type="number" min={0} className="input" value={v.min} onChange={(e) => setV({ ...v, min: e.target.value })} />
        </div>
        <div>
          <label className="label">{t("maxPrice")}</label>
          <input type="number" min={0} className="input" value={v.max} onChange={(e) => setV({ ...v, max: e.target.value })} />
        </div>
      </div>

      <div>
        <label className="label">{t("sort")}</label>
        <select className="input" value={v.sort} onChange={(e) => setV({ ...v, sort: e.target.value })}>
          <option value="newest">{t("newest")}</option>
          <option value="popular">{t("popular")}</option>
          <option value="priceAsc">{t("priceAsc")}</option>
          <option value="priceDesc">{t("priceDesc")}</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-navy">
        <input type="checkbox" checked={v.sale} onChange={(e) => setV({ ...v, sale: e.target.checked })} />
        {t("onSale")}
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold text-navy">
        <input type="checkbox" checked={v.free} onChange={(e) => setV({ ...v, free: e.target.checked })} />
        {t("freeShipping")}
      </label>

      <div className="flex gap-2">
        <button className="btn-primary flex-1">{t("apply")}</button>
        <button type="button" className="btn-outline" onClick={() => router.push("/products")}>
          {t("reset")}
        </button>
      </div>
    </form>
  );
}
