import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale, id  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const [p, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { variants: true } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!p) notFound();

  const uniq = (xs: (string | null)[]) => Array.from(new Set(xs.filter(Boolean) as string[]));

  return (
    <div>
      <h1 className="section-title">{t("editProduct")}</h1>
      <ProductForm
        categories={categories}
        initial={{
          id: p.id,
          slug: p.slug,
          titleAr: p.titleAr,
          titleEn: p.titleEn,
          descriptionAr: p.descriptionAr,
          descriptionEn: p.descriptionEn,
          priceUsd: String(p.priceUsd),
          compareAtUsd: p.compareAtUsd ? String(p.compareAtUsd) : "",
          stock: String(p.stock),
          categoryId: p.categoryId,
          images: p.images.join("\n"),
          colors: uniq(p.variants.map((v) => v.color)).join(", "),
          sizes: uniq(p.variants.map((v) => v.size)).join(", "),
          freeShipping: p.freeShipping,
          isFeatured: p.isFeatured,
          isActive: p.isActive,
        }}
      />
    </div>
  );
}
