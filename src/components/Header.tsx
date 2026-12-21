"use client";
import ThemeToggle from "@/components/ThemeToggle";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Globe, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";
import { useCurrency } from "@/store/currency";
import { cartCount, useCart } from "@/store/cart";
import { logoutAction } from "@/app/actions";
import Price from "./Price";

type Props = {
  user: { name: string; role: string } | null;
  freeShippingThreshold: number;
};

export default function Header({ user, freeShippingThreshold }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { currency, setCurrency } = useCurrency();
  const count = useCart((s) => cartCount(s.lines));
  const isStaff = user && (user.role === "ADMIN" || user.role === "STAFF");

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/products", label: t("nav.shop") },
    { href: "/services/education", label: t("services.education") },
    { href: "/services/trading", label: t("services.trading") },
    { href: "/services/logistics", label: t("services.logistics") },
    { href: "/services/marketing", label: t("services.marketing") },
  ];

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/products${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-navy py-1.5 text-center text-xs font-semibold text-white">
        {t("home.freeShippingBar", { amount: "" })}
        <span className="text-gold">
          <Price usd={freeShippingThreshold} />
        </span>
      </div>

      <div className="container flex items-center gap-3 py-3">
        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="menu">
          {open ? <X /> : <Menu />}
        </button>

        <Link href="/" className="flex flex-col leading-none">
          <span className="text-2xl font-black tracking-tight text-navy">
            Do<span className="text-gold">it</span>
            <span className="mx-1 text-base font-bold text-slate-600 dark:text-slate-300">{locale === "ar" ? "دويت" : ""}</span>
          </span>
          <span className="mt-0.5 hidden text-[10px] font-bold tracking-widest text-slate-500 dark:text-slate-400 sm:block">
            {t("brand.taglineEn")}
          </span>
        </Link>

        <form onSubmit={onSearch} className="relative mx-2 hidden flex-1 md:block">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("nav.search")}
            className="input pe-10"
          />
          <button className="absolute end-3 top-1/2 -translate-y-1/2 text-navy" aria-label={t("common.search")}>
            <Search size={18} />
          </button>
        </form>

        <div className="ms-auto flex items-center gap-2 md:ms-0">
            <ThemeToggle className="mx-1" />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs font-bold text-navy"
            aria-label={t("common.currency")}
          >
            {Object.keys(CURRENCIES).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <button
            onClick={() => router.replace(pathname, { locale: locale === "ar" ? "en" : "ar" })}
            className="flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-navy"
            aria-label={t("common.language")}
          >
            <Globe size={14} />
            {locale === "ar" ? "EN" : "عربي"}
          </button>

          {user ? (
            <div className="group relative">
              <button className="flex items-center gap-1 text-navy">
                <User size={22} />
              </button>
              <div className="invisible absolute end-0 top-full z-50 w-44 rounded-lg bg-white p-2 text-sm shadow-card group-hover:visible">
                <div className="truncate px-2 py-1 font-bold text-navy">{user.name}</div>
                <Link href="/account" className="block rounded px-2 py-1.5 hover:bg-silver">
                  {t("nav.account")}
                </Link>
                {isStaff && (
                  <Link href="/admin" className="block rounded px-2 py-1.5 hover:bg-silver">
                    {t("nav.admin")}
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await logoutAction();
                    router.refresh();
                  }}
                  className="block w-full rounded px-2 py-1.5 text-start hover:bg-silver"
                >
                  {t("nav.logout")}
                </button>
              </div>
            </div>
          ) : (
            <Link href="/account" className="text-navy" aria-label={t("nav.login")}>
              <User size={22} />
            </Link>
          )}

          <Link href="/cart" className="relative text-navy" aria-label={t("nav.cart")}>
            <ShoppingBag size={24} />
            {count > 0 && (
              <span
                className="absolute -end-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-black text-navy"
                suppressHydrationWarning
              >
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Desktop nav */}
      <nav className="hidden border-t border-slate-100 md:block">
        <div className="container flex gap-6 py-2 text-sm font-bold text-navy">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-gold-dark">
              {l.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-slate-100 bg-white p-4 md:hidden">
          <form onSubmit={onSearch} className="mb-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("nav.search")} className="input" />
          </form>
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded px-2 py-2 font-bold text-navy hover:bg-silver"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
