import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/queries";
import ProductBuy from "@/components/ProductBuy";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params: paramsPromise }: Props) : Promise<Metadata> {
  const params = await paramsPromise;
  const data = await getProduct(params.slug);
  if (!data) return {};
  const p = data.product;
  return {
    title: params.locale === "ar" ? p.titleAr : p.titleEn,
    description: (params.locale === "ar" ? p.descriptionAr : p.descriptionEn).slice(0, 160),
    openGraph: { images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params: paramsPromise }: Props)  {
  const params = await paramsPromise;
  const {  locale, slug  } = await paramsPromise;

  setRequestLocale(locale);
  const data = await getProduct(slug);
  if (!data) notFound();
  const t = await getTranslations("product");

  // fire-and-forget view counter
  db.product.update({ where: { id: data.product.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  return (
    <div className="container py-8">
      <ProductBuy p={data.product} />
      {data.related.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title">{t("related")}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {data.related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
