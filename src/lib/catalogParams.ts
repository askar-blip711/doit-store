import type { CatalogParams } from "./queries";

export function parseCatalogParams(sp: URLSearchParams | Record<string, string | string[] | undefined>): CatalogParams {
  const get = (k: string): string | null => {
    if (sp instanceof URLSearchParams) return sp.get(k);
    const v = sp[k];
    return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
  };
  const num = (k: string) => {
    const v = get(k);
    return v && !Number.isNaN(Number(v)) ? Number(v) : undefined;
  };
  const sort = get("sort");
  return {
    q: get("q") || undefined,
    category: get("category") || undefined,
    min: num("min"),
    max: num("max"),
    sale: get("sale") === "1",
    free: get("free") === "1",
    sort: sort === "priceAsc" || sort === "priceDesc" || sort === "popular" ? sort : "newest",
    page: num("page") ?? 1,
  };
}
