"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { loginAction, registerAction } from "@/app/actions";

export default function AuthForm() {
  const t = useTranslations("account");
  const tc = useTranslations("common");
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [f, setF] = useState({ name: "", email: "", password: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = mode === "login" ? await loginAction(f) : await registerAction(f);
      if (res.ok) router.refresh();
      else setError(res.error === "exists" ? t("exists") : res.error === "invalid" ? t("invalid") : tc("error"));
    });
  }

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-black text-navy">{mode === "login" ? t("loginTitle") : t("registerTitle")}</h1>
      {mode === "register" && (
        <div>
          <label className="label">{t("name")}</label>
          <input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </div>
      )}
      <div>
        <label className="label">{t("email")}</label>
        <input required type="email" dir="ltr" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </div>
      <div>
        <label className="label">{t("password")}</label>
        <input required type="password" minLength={8} dir="ltr" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      </div>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "…" : mode === "login" ? t("loginTitle") : t("registerTitle")}
      </button>
      <p className="text-center text-sm text-slate-600">
        {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
        <button type="button" className="font-bold text-navy underline" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? t("registerTitle") : t("loginTitle")}
        </button>
      </p>
    </form>
  );
}
