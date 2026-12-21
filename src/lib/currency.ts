// Static demo rates relative to USD. Replace with a live rates API in production.
export const CURRENCIES = {
  USD: { symbol: "$", rate: 1, decimals: 2 },
  SAR: { symbol: "ر.س", rate: 3.75, decimals: 2 },
  AED: { symbol: "د.إ", rate: 3.67, decimals: 2 },
  YER: { symbol: "ر.ي", rate: 250, decimals: 0 },
  CNY: { symbol: "¥", rate: 7.2, decimals: 2 },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export function formatPrice(usd: number, code: CurrencyCode, locale: string) {
  const c = CURRENCIES[code];
  const value = usd * c.rate;
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    minimumFractionDigits: c.decimals,
    maximumFractionDigits: c.decimals,
  }).format(value);
  return code === "USD" || code === "CNY" ? `${c.symbol}${num}` : `${num} ${c.symbol}`;
}
