import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import Price from "@/components/Price";

export const dynamic = "force-dynamic";

export default async function AdminDashboard({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const [orders, revenue, lowStock, newServices, recent] = await Promise.all([
    db.order.count(),
    db.order.aggregate({ _sum: { totalUsd: true }, where: { status: { notIn: ["CANCELLED", "RETURNED"] } } }),
    db.product.count({ where: { isActive: true, stock: { lte: 5 } } }),
    db.serviceRequest.count({ where: { status: "NEW" } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const cards = [
    { label: t("totalOrders"), value: String(orders) },
    { label: t("revenue"), value: <Price usd={Number(revenue._sum.totalUsd ?? 0)} /> },
    { label: t("lowStock"), value: String(lowStock) },
    { label: t("newRequests"), value: String(newServices) },
  ];

  return (
    <div>
      <h1 className="section-title">{t("dashboard")}</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <p className="text-xs font-bold text-slate-500">{c.label}</p>
            <p className="mt-1 text-2xl font-black text-navy">{c.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-2 mt-8 text-lg font-extrabold text-navy">{t("orders")}</h2>
      <div className="card divide-y">
        {recent.map((o) => (
          <div key={o.id} className="flex items-center justify-between p-3 text-sm">
            <span className="font-bold text-navy" dir="ltr">{o.number}</span>
            <span>{o.customerName}</span>
            <Price usd={Number(o.totalUsd)} className="font-bold" />
          </div>
        ))}
      </div>
    </div>
  );
}
