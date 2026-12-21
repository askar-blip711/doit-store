"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { ProductDTO } from "@/lib/queries";
import ProductCard from "./ProductCard";

type Props = {
  initial: ProductDTO[];
  pages: number;
  queryString: string; // filters without page
};

export default function InfiniteProductGrid({ initial, pages, queryString }: Props) {
  const t = useTranslations("catalog");
  const [items, setItems] = useState(initial);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const hasMore = page < pages;

  // Reset when filters change (parent remounts via key, but keep this safe).
  useEffect(() => {
    setItems(initial);
    setPage(1);
  }, [initial, queryString]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/products?${queryString}&page=${page + 1}`);
      const data = await res.json();
      setItems((prev) => [...prev, ...data.items]);
      setPage((p) => p + 1);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, queryString, page]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  if (!items.length) return <p className="py-16 text-center text-slate-500">{t("noResults")}</p>;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
      <div ref={sentinel} className="mt-6 flex justify-center">
        {hasMore && (
          <button onClick={loadMore} disabled={loading} className="btn-outline">
            {loading ? "…" : t("loadMore")}
          </button>
        )}
      </div>
    </>
  );
}
