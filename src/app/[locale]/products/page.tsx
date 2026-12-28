import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { getCatalog } from "@/lib/queries";
import { parseCatalogParams } from "@/lib/catalogParams";
import CatalogFilters from "@/components/CatalogFilters";
import InfiniteProductGrid from "@/components/InfiniteProductGrid";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
})  {
  const { locale } = await paramsPromise;
  const searchParams = await searchParamsPromise;
  setRequestLocale(locale);
  const t = await getTranslations("catalog");
  const params = parseCatalogParams(searchParams);
  const [result, categories] = await Promise.all([
    getCatalog({ ...params, page: 1 }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string") flat[k] = v;
  const qs = new URLSearchParams(flat);
  qs.delete("page");
  const queryString = qs.toString();

  return (
    <div className="container py-8">
      <div className="mb-4 flex items-end justify-between">
        <h1 className="section-title">{t("title")}</h1>
        <span className="mb-4 text-sm text-slate-500">{t("results", { count: result.total })}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <CatalogFilters categories={categories} current={flat} />
        </aside>
        <section>
          <InfiniteProductGrid
            key={queryString}
            initial={result.items}
            pages={result.pages}
            queryString={queryString}
          />
        </section>
      </div>
    </div>
  );
}
