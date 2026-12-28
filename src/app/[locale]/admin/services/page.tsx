import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import StatusSelect from "@/components/admin/StatusSelect";

export const dynamic = "force-dynamic";

const COLUMNS = ["NEW", "REVIEW", "IN_PROGRESS", "DONE"] as const;
const TYPE_COLOR: Record<string, string> = {
  EDUCATION: "bg-blue-100 text-blue-800",
  TRADING: "bg-amber-100 text-amber-800",
  LOGISTICS: "bg-emerald-100 text-emerald-800",
  MARKETING: "bg-purple-100 text-purple-800",
};

export default async function AdminServices({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const ts = await getTranslations("status");
  const tsv = await getTranslations("services");
  const rows = await db.serviceRequest.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const typeLabel = (type: string) => tsv(type.toLowerCase());

  return (
    <div>
      <h1 className="section-title">{t("serviceRequests")}</h1>
      <div className="grid gap-3 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const items = rows.filter((r) => r.status === col);
          return (
            <div key={col} className="rounded-xl bg-navy-50 p-2">
              <p className="mb-2 flex items-center justify-between px-1 text-sm font-extrabold text-navy">
                {ts(col)} <span className="rounded-full bg-white px-2 text-xs">{items.length}</span>
              </p>
              <div className="space-y-2">
                {items.map((r) => (
                  <div key={r.id} className="card space-y-2 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${TYPE_COLOR[r.type]}`}>{typeLabel(r.type)}</span>
                      <span className="text-[11px] text-slate-500" dir="ltr">{r.code}</span>
                    </div>
                    <p className="font-bold text-navy">{r.name}</p>
                    <a href={`tel:${r.phone}`} dir="ltr" className="block text-xs text-slate-600">{r.phone}</a>
                    <p className="line-clamp-3 text-xs text-slate-600">{r.details}</p>
                    <StatusSelect kind="service" id={r.id} value={r.status} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
