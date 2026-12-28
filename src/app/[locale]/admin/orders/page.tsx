import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import Price from "@/components/Price";
import StatusSelect from "@/components/admin/StatusSelect";
import PrintButton from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

const STATUSES = ["NEW", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED", "RETURNED"] as const;

export default async function AdminOrders({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<any>;
  searchParams: Promise<any>;
})  {
  const {  locale  } = await paramsPromise;
  const searchParams = await searchParamsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const ts = await getTranslations("status");
  const l = await getLocale();
  const status = STATUSES.find((s) => s === searchParams.status);

  const orders = await db.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 100,
  });

  return (
    <div>
      <h1 className="section-title">{t("orders")}</h1>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/orders" className={`rounded-full px-3 py-1 font-bold ${!status ? "bg-navy text-white" : "bg-white text-navy"}`}>All</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={`rounded-full px-3 py-1 font-bold ${status === s ? "bg-navy text-white" : "bg-white text-navy"}`}>
            {ts(s)}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="card p-4 print:break-inside-avoid">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-black text-navy" dir="ltr">{o.number}</p>
                <p className="text-xs text-slate-500">{o.createdAt.toLocaleString(l === "ar" ? "ar-EG-u-nu-latn" : "en-US")}</p>
              </div>
              <Price usd={Number(o.totalUsd)} className="text-lg font-black text-navy" />
              <StatusSelect kind="order" id={o.id} value={o.status} />
            </div>

            <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
              <div>
                <p className="font-bold text-navy">{o.customerName}</p>
                <a href={`tel:${o.phone}`} dir="ltr" className="text-slate-600">{o.phone}</a>
                <p className="text-slate-600">{o.country} – {o.city}</p>
                <p className="text-slate-600">{o.address}</p>
                {o.notes && <p className="mt-1 text-xs italic text-slate-500">{o.notes}</p>}
              </div>
              <ul className="space-y-1">
                {o.items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-2">
                    <span>
                      {l === "ar" ? i.titleAr : i.titleEn}
                      {(i.color || i.size) && <span className="text-slate-500"> ({[i.color, i.size].filter(Boolean).join(" / ")})</span>} ×{i.quantity}
                    </span>
                    <Price usd={Number(i.priceUsd) * i.quantity} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 flex gap-3 print:hidden">
              {null}
              <PrintButton />
            </div>
          </div>
        ))}
        {orders.length === 0 && <p className="py-10 text-center text-slate-500">—</p>}
      </div>
    </div>
  );
}
