import Image from "next/image";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import Price from "@/components/Price";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProducts({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const l = await getLocale();
  const products = await db.product.findMany({ orderBy: { createdAt: "desc" }, include: { category: true } });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="section-title !mb-0">{t("products")}</h1>
        <Link href="/admin/products/new" className="btn-gold">{t("newProduct")}</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-silver text-start text-xs text-slate-500">
            <tr>
              <th className="p-3 text-start" />
              <th className="p-3 text-start">{t("titleAr")}</th>
              <th className="p-3 text-start">{t("price")}</th>
              <th className="p-3 text-start">{t("stock")}</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p.id} className={p.isActive ? "" : "opacity-50"}>
                <td className="p-2">
                  <div className="relative h-12 w-10 overflow-hidden rounded bg-silver">
                    {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" />}
                  </div>
                </td>
                <td className="p-3 font-bold text-navy">{l === "ar" ? p.titleAr : p.titleEn}</td>
                <td className="p-3"><Price usd={Number(p.priceUsd)} /></td>
                <td className={`p-3 font-bold ${p.stock <= 5 ? "text-red-600" : ""}`}>{p.stock}</td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link href={`/admin/products/${p.id}`} className="font-bold text-navy underline">{t("edit")}</Link>
                    <DeleteProductButton id={p.id} label={t("delete")} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
