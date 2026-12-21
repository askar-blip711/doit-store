"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { submitServiceRequestAction } from "@/app/actions";

type Type = "EDUCATION" | "TRADING" | "LOGISTICS" | "MARKETING";

export default function ServiceRequestForm({ type }: { type: Type }) {
  const t = useTranslations("services");
  const tc = useTranslations("common");
  const [pending, start] = useTransition();
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [f, setF] = useState({ name: "", phone: "", email: "", details: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await submitServiceRequestAction({ ...f, type });
      if (res.ok) setCode(res.code);
      else setError(tc("error"));
    });
  }

  if (code) {
    return (
      <div className="card p-6 text-center">
        <CheckCircle2 className="mx-auto mb-2 text-emerald-500" size={48} />
        <p className="font-bold text-navy">{t("sent")}</p>
        <p className="mt-2 text-sm text-slate-600">
          {t("refCode")}: <b className="select-all text-navy" dir="ltr">{code}</b>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-3 p-5">
      <h3 className="text-lg font-extrabold text-navy">{t("requestTitle")}</h3>
      <div>
        <label className="label">{t("name")}</label>
        <input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </div>
      <div>
        <label className="label">{t("phone")}</label>
        <input required dir="ltr" inputMode="tel" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      </div>
      <div>
        <label className="label">{t("email")}</label>
        <input type="email" dir="ltr" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </div>
      <div>
        <label className="label">{t("details")}</label>
        <textarea required minLength={5} rows={4} className="input" value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} />
      </div>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "…" : t("submit")}</button>
    </form>
  );
}
