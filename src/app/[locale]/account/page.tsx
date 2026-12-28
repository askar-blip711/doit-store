import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Gift } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";
import Price from "@/components/Price";

export const dynamic = "force-dynamic";

const STATUS_COLOR: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-amber-100 text-amber-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
  RETURNED: "bg-slate-200 text-slate-700",
};

export default async function AccountPage({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const session = await getSession();
  const t = await getTranslations("account");
  const ts = await getTranslations("status");
  const l = await getLocale();

  if (!session) {
    return (
      <div className="container py-10">
        <AuthForm />
      </div>
    );
  }

  const user = await db.user.findUnique({
    where: { id: session.id },
    include: { orders: { orderBy: { createdAt: "desc" }, include: { items: true }, take: 30 } },
  });
  if (!user) return <div className="container py-10"><AuthForm /></div>;

  return (
    <div className="container py-8">
      <h1 className="section-title">{t("title")}</h1>
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <p className="text-lg font-black text-navy">{user.name}</p>
          <p className="text-sm text-slate-500" dir="ltr">{user.email}</p>
        </div>
        <div className="card flex items-center gap-4 bg-gradient-to-l from-gold to-gold-light p-5">
          <Gift className="text-navy" size={36} />
          <div>
            <p className="text-sm font-bold text-navy/80">{t("points")}</p>
            <p className="text-3xl font-black text-navy">{user.points}</p>
          </div>
        </div>
      </div>

      <h2 className="mb-3 text-xl font-extrabold text-navy">{t("orders")}</h2>
      {user.orders.length === 0 ? (
        <p className="text-slate-500">{t("noOrders")}</p>
      ) : (
        <div className="space-y-3">
          {user.orders.map((o) => (
            <div key={o.id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-black text-navy" dir="ltr">{o.number}</p>
                  <p className="text-xs text-slate-500">{o.createdAt.toLocaleDateString(l === "ar" ? "ar-EG-u-nu-latn" : "en-US")}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLOR[o.status]}`}>{ts(o.status)}</span>
                <Price usd={Number(o.totalUsd)} className="font-black text-navy" />
              </div>
              <p className="mt-2 line-clamp-1 text-sm text-slate-600">
                {o.items.map((i) => `${l === "ar" ? i.titleAr : i.titleEn} ×${i.quantity}`).join("، ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
