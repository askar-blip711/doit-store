"use client";
import { useLocale } from "next-intl";
import { formatPrice } from "@/lib/currency";
import { useCurrency } from "@/store/currency";

export default function Price({ usd, className }: { usd: number; className?: string }) {
  const locale = useLocale();
  const currency = useCurrency((s) => s.currency);
  return (
    <span className={className} suppressHydrationWarning>
      {formatPrice(usd, currency, locale)}
    </span>
  );
}
