import { Prisma } from "@prisma/client";
import { db } from "./db";

export type ProductDTO = {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  compareAt: number | null;
  images: string[];
  stock: number;
  freeShipping: boolean;
  isNew: boolean;
  ratingAvg: number;
  ratingCount: number;
  pointsReward: number;
  categorySlug?: string;
  variants?: { id: string; color: string | null; size: string | null; stock: number }[];
};

type ProductRow = Prisma.ProductGetPayload<{ include: { category: true; variants: true } }>;

export function toDTO(p: ProductRow): ProductDTO {
  return {
    id: p.id,
    slug: p.slug,
    titleAr: p.titleAr,
    titleEn: p.titleEn,
    descriptionAr: p.descriptionAr,
    descriptionEn: p.descriptionEn,
    price: Number(p.priceUsd),
    compareAt: p.compareAtUsd ? Number(p.compareAtUsd) : null,
    images: p.images,
    stock: p.stock,
    freeShipping: p.freeShipping,
    isNew: p.isNew,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    pointsReward: p.pointsReward,
    categorySlug: p.category?.slug,
    variants: p.variants?.map((v) => ({ id: v.id, color: v.color, size: v.size, stock: v.stock })),
  };
}

const include = { category: true, variants: true } satisfies Prisma.ProductInclude;

export async function getHomeData() {
  const base = { where: { isActive: true }, include, take: 8 } as const;
  const [newest, best, sale, categories, banners] = await Promise.all([
    db.product.findMany({ ...base, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ ...base, orderBy: { soldCount: "desc" } }),
    db.product.findMany({
      where: { isActive: true, compareAtUsd: { not: null } },
      include,
      take: 8,
      orderBy: { soldCount: "desc" },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    db.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return {
    newest: newest.map(toDTO),
    best: best.map(toDTO),
    sale: sale.map(toDTO),
    categories,
    banners,
  };
}

export type CatalogParams = {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  sale?: boolean;
  free?: boolean;
  sort?: "newest" | "priceAsc" | "priceDesc" | "popular";
  page?: number;
};

export const PAGE_SIZE = 12;

export async function getCatalog(params: CatalogParams) {
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (params.q) {
    where.OR = [
      { titleAr: { contains: params.q, mode: "insensitive" } },
      { titleEn: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.category) where.category = { slug: params.category };
  if (params.min != null || params.max != null) {
    where.priceUsd = {
      ...(params.min != null ? { gte: params.min } : {}),
      ...(params.max != null ? { lte: params.max } : {}),
    };
  }
  if (params.sale) where.compareAtUsd = { not: null };
  if (params.free) where.freeShipping = true;

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    params.sort === "priceAsc"
      ? { priceUsd: "asc" }
      : params.sort === "priceDesc"
        ? { priceUsd: "desc" }
        : params.sort === "popular"
          ? { soldCount: "desc" }
          : { createdAt: "desc" };

  const page = Math.max(1, params.page ?? 1);
  const [rows, total] = await Promise.all([
    db.product.findMany({ where, include, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.product.count({ where }),
  ]);
  return { items: rows.map(toDTO), total, page, pages: Math.ceil(total / PAGE_SIZE) };
}

export async function getProduct(slug: string) {
  const p = await db.product.findUnique({ where: { slug }, include });
  if (!p || !p.isActive) return null;
  const related = await db.product.findMany({
    where: { isActive: true, categoryId: p.categoryId, NOT: { id: p.id } },
    include,
    take: 4,
  });
  return { product: toDTO(p), related: related.map(toDTO) };
}

export async function getSettings() {
  const rows = await db.setting.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    freeShippingThresholdUsd: Number(map.freeShippingThresholdUsd ?? 50),
    flatShippingUsd: Number(map.flatShippingUsd ?? 6),
    pointsPerUsd: Number(map.pointsPerUsd ?? 1),
    whatsapp: map.whatsapp ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  };
}
