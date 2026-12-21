"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { trackServiceAction } from "@/app/actions";
import { estimateShipping } from "@/lib/pricing";
import Price from "./Price";

export function TrackService() {
  const t = useTranslations("services");
  const ts = useTranslations("status");
  const tc = useTranslations("common");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();

  return (
    <div className="card space-y-3 p-5">
      <h3 className="text-lg font-extrabold text-navy">{t("trackTitle")}</h3>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setError(false);
          setStatus(null);
          start(async () => {
            const r = await trackServiceAction(code);
            if (r.ok) setStatus(r.status);
            else setError(true);
          });
        }}
      >
        <input dir="ltr" className="input" placeholder="SRV-XXXXXXXX" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-primary" disabled={pending || !code}>{t("track")}</button>
      </form>
      {status && (
        <p className="rounded bg-navy-50 p-3 text-sm">
          {t("status")}: <b className="text-navy">{ts(status)}</b>
        </p>
      )}
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{tc("error")}</p>}
    </div>
  );
}

export function ShippingCalculator() {
  const t = useTranslations("services");
  const [weight, setWeight] = useState(5);
  const [value, setValue] = useState(100);
  const [method, setMethod] = useState<"air" | "sea">("air");
  const est = estimateShipping(weight, value, method);

  return (
    <div className="card space-y-3 p-5">
      <h3 className="text-lg font-extrabold text-navy">{t("calcTitle")}</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">{t("weight")}</label>
          <input type="number" min={0.1} step={0.1} className="input" value={weight} onChange={(e) => setWeight(Number(e.target.value) || 0)} />
        </div>
        <div>
          <label className="label">{t("goodsValue")}</label>
          <input type="number" min={0} className="input" value={value} onChange={(e) => setValue(Number(e.target.value) || 0)} />
        </div>
      </div>
      <div>
        <label className="label">{t("method")}</label>
        <div className="flex gap-2">
          {(["air", "sea"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-bold ${method === m ? "border-navy bg-navy text-white" : "border-slate-300 text-navy"}`}
            >
              {t(m)}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-lg bg-navy-50 p-4 text-center">
        <p className="text-sm text-navy/70">{t("estimate")}</p>
        <Price usd={est.total} className="text-3xl font-black text-navy" />
      </div>
      <p className="text-xs text-slate-500">{t("estimateNote")}</p>
    </div>
  );
}
