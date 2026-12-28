import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProduct({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <h1 className="section-title">{t("newProduct")}</h1>
      <ProductForm
        categories={categories}
        initial={{
          slug: "",
          titleAr: "",
          titleEn: "",
          descriptionAr: "",
          descriptionEn: "",
          priceUsd: "",
          compareAtUsd: "",
          stock: "0",
          categoryId: "",
          images: "",
          colors: "",
          sizes: "",
          freeShipping: false,
          isFeatured: false,
          isActive: true,
        }}
      />
    </div>
  );
}
