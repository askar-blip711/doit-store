"use client";
import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { YEMEN_WALLETS, WHATSAPP_NUMBER, getWallet, type YemenPaymentMethod } from "@/lib/payments";
import { Link } from "@/i18n/navigation";
import { placeOrderAction } from "@/app/actions";
import { useCart } from "@/store/cart";
import Price from "./Price";
import { useCartTotals, type ShipSettings } from "./CartView";

const PAYMENT_METHOD_VALUE = "BANK_TRANSFER" as const;

export default function CheckoutForm({
  settings,
  whatsapp,
  defaults,
}: {
  settings: ShipSettings;
  whatsapp: string;
  defaults: { name: string; email: string };
}) {
  const t = useTranslations("checkout");
  const tc = useTranslations("cart");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const isAr = locale === "ar";
  const clear = useCart((s) => s.clear);
  const { lines, subtotal, shipping, total } = useCartTotals(settings);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [orderNo, setOrderNo] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<YemenPaymentMethod>("kuraimi");
  const [paymentRef, setPaymentRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [placed, setPlaced] = useState<{ number: string; total: number; walletId: YemenPaymentMethod; paymentRef: string; name: string; phone: string; city: string; address: string; items: string } | null>(null);
  const [f, setF] = useState({
    customerName: defaults.name,
    phone: "",
    email: defaults.email,
    country: "",
    city: "",
    address: "",
    notes: "",
  });

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const copyAccount = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const wallet = getWallet(walletId);
    if (!wallet) {
      setError(isAr ? "اختر طريقة دفع" : "Select a payment method");
      return;
    }
    const walletLabel = isAr ? wallet.nameAr : wallet.nameEn;
    const paymentNote = `[الدفع: ${walletLabel} | رقم العملية: ${paymentRef.trim() || "لم يحدد"}]`;
    const combinedNotes = [f.notes, paymentNote].filter(Boolean).join("\n");
    const itemsSummary = lines
      .map((l: any) => `${isAr ? (l.titleAr || l.titleEn || "منتج") : (l.titleEn || l.titleAr || "Item")} × ${l.quantity}`)
      .join(isAr ? "، " : ", ");
    const snapshot = {
      number: "",
      total: Number(total),
      walletId,
      paymentRef: paymentRef.trim(),
      name: f.customerName,
      phone: f.phone,
      city: f.city,
      address: f.address,
      items: itemsSummary,
    };
    start(async () => {
      const res = await placeOrderAction({
        ...f,
        notes: combinedNotes,
        paymentMethod: "BANK_TRANSFER",
        items: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })),
      });
      if (res.ok) {
        setPlaced({ ...snapshot, number: res.number });
        setOrderNo(res.number);
        clear();
      } else {
        setError(res.error === "out_of_stock" ? (isAr ? "بعض المنتجات غير متوفرة" : "Out of stock") : tCommon("error"));
      }
    });
  }


  if (orderNo) {
    const w = placed ? getWallet(placed.walletId) : null;
    const waDigits = (whatsapp || WHATSAPP_NUMBER || "967776381893").replace(/\D/g, "");
    const waLines = [
      isAr ? "طلب جديد من متجر Doit" : "New order from Doit",
      `${t("orderNumber")}: ${orderNo}`,
      `${isAr ? "الاسم" : "Name"}: ${placed?.name || f.customerName}`,
      `${isAr ? "الجوال" : "Phone"}: ${placed?.phone || f.phone}`,
      `${isAr ? "المدينة" : "City"}: ${placed?.city || f.city}`,
      `${isAr ? "العنوان" : "Address"}: ${placed?.address || f.address}`,
      `${isAr ? "طريقة الدفع" : "Payment"}: ${w ? (isAr ? w.nameAr : w.nameEn) : ""}`,
      w?.accountNumber ? `${isAr ? "رقم الحساب" : "Account"}: ${w.accountNumber}` : "",
      `${isAr ? "رقم العملية" : "Reference"}: ${placed?.paymentRef || (isAr ? "لم يحدد" : "N/A")}`,
      `${isAr ? "الإجمالي" : "Total"}: ${Number(placed?.total ?? total ?? 0).toFixed(2)}`,
      `${isAr ? "المنتجات" : "Items"}: ${placed?.items || ""}`,
    ].filter(Boolean);
    const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waLines.join("\n"))}`;

    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <CheckCircle2 className="mx-auto mb-3 text-emerald-500" size={56} />
        <h2 className="text-2xl font-black text-navy dark:text-white">{t("success")}</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          {t("orderNumber")}: <b className="text-navy dark:text-amber-300">{orderNo}</b>
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("willContact")}</p>

        {w && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-start dark:border-slate-700 dark:bg-slate-900">
            <div className="text-xs font-bold text-slate-500">{isAr ? "طريقة الدفع" : "Payment method"}</div>
            <div className="font-black text-navy dark:text-amber-300">{isAr ? w.nameAr : w.nameEn}</div>

            {w.accountNumber ? (
              <div className="mt-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500">{isAr ? w.accountLabelAr : "Account number"}</div>
                  <div className="font-mono text-lg font-black text-navy dark:text-amber-300" dir="ltr">
                    {w.accountNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyAccount(w.accountNumber)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-navy dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {copied ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ الرقم" : "Copy")}
                </button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                {isAr ? "سيتم إرسال رقم المحفظة عبر واتساب." : "Wallet number will be sent via WhatsApp."}
              </p>
            )}

            {placed?.paymentRef && (
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {isAr ? "رقم العملية" : "Reference"}: <b dir="ltr">{placed.paymentRef}</b>
              </p>
            )}
          </div>
        )}

        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          {isAr
            ? "أرسل صورة إشعار التحويل عبر واتساب لتأكيد الطلب."
            : "Send the transfer receipt via WhatsApp to confirm your order."}
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn bg-[#25D366] text-white hover:opacity-90"
          >
            <MessageCircle size={18} /> {isAr ? "إرسال تفاصيل الطلب عبر واتساب" : "Send order details via WhatsApp"}
          </a>
          <Link href="/products" className="btn-outline">{tc("continue")}</Link>
        </div>
      </div>
    );
  }


  if (lines.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 font-bold text-navy">{tc("empty")}</p>
        <Link href="/products" className="btn-primary">{tc("continue")}</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t("fullName")}</label>
            <input required className="input" value={f.customerName} onChange={set("customerName")} />
          </div>
          <div>
            <label className="label">{t("phone")}</label>
            <input required dir="ltr" inputMode="tel" className="input" value={f.phone} onChange={set("phone")} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t("email")}</label>
            <input type="email" dir="ltr" className="input" value={f.email} onChange={set("email")} />
          </div>
          <div>
            <label className="label">{t("country")}</label>
            <input required className="input" value={f.country} onChange={set("country")} />
          </div>
          <div>
            <label className="label">{t("city")}</label>
            <input required className="input" value={f.city} onChange={set("city")} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t("address")}</label>
            <textarea required rows={2} className="input" value={f.address} onChange={set("address")} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t("notes")}</label>
            <textarea rows={2} className="input" value={f.notes} onChange={set("notes")} />
          </div>
        </div>
        <div>
          <div className="label">{isAr ? "طريقة الدفع" : "Payment method"}</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {YEMEN_WALLETS.map((w) => {
              const active = walletId === w.id;
              const label = isAr ? w.nameAr : w.nameEn;
              const note = isAr ? w.noteAr : w.noteEn;
              return (
                <label
                  key={w.id}
                  className={
                    "relative flex cursor-pointer flex-col gap-1 rounded-xl border-2 p-3 text-sm transition " +
                    (active
                      ? "border-navy bg-navy-50 dark:border-amber-400 dark:bg-slate-800"
                      : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900")
                  }
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentWallet"
                      checked={active}
                      onChange={() => {
                        setWalletId(w.id);
                        setCopied(false);
                      }}
                    />
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-black text-white"
                      style={{ backgroundColor: w.color }}
                    >
                      {w.badge}
                    </span>
                    <span className="font-bold text-navy dark:text-slate-100">{label}</span>
                    {w.accountNumber ? (
                      <span className="ms-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        {isAr ? "متاح" : "Available"}
                      </span>
                    ) : (
                      <span className="ms-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        {isAr ? "عبر واتساب" : "via WhatsApp"}
                      </span>
                    )}
                  </div>

                  {active && (
                    <div className="mt-1 space-y-2">
                      {w.accountNumber ? (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-white p-2 dark:bg-slate-950">
                          <div>
                            <div className="text-[10px] text-slate-500">
                              {isAr ? w.accountLabelAr : "Account number"}
                            </div>
                            <div className="font-mono text-base font-black text-navy dark:text-amber-300" dir="ltr">
                              {w.accountNumber}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyAccount(w.accountNumber)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-navy hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100"
                          >
                            {copied ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ" : "Copy")}
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                          {isAr
                            ? "سيتم إرسال رقم المحفظة عبر واتساب بعد تأكيد الطلب."
                            : "Wallet number will be sent via WhatsApp after order confirmation."}
                        </div>
                      )}

                      <p className="text-xs text-slate-500 dark:text-slate-400">{note}</p>

                      <div>
                        <label className="label text-xs">
                          {isAr ? "رقم العملية / اسم المرسل (اختياري)" : "Reference / sender name (optional)"}
                        </label>
                        <input
                          className="input"
                          value={paymentRef}
                          onChange={(e) => setPaymentRef(e.target.value)}
                          placeholder={isAr ? "مثال: 123456 أو اسم المرسل" : "e.g. 123456 or sender name"}
                          dir="ltr"
                        />
                      </div>
                    </div>
                  )}
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? "بعد التحويل أرسل صورة الإشعار عبر واتساب لتأكيد طلبك."
              : "After transfer, send the receipt via WhatsApp to confirm your order."}
          </p>
        </div>

      </div>

      <aside className="card h-fit space-y-3 p-5">
        <div className="flex justify-between text-sm"><span>{tc("subtotal")}</span><Price usd={subtotal} className="font-bold" /></div>
        <div className="flex justify-between text-sm">
          <span>{tc("shipping")}</span>
          {shipping === 0 ? <span className="font-bold text-emerald-600">{tc("free")}</span> : <Price usd={shipping} className="font-bold" />}
        </div>
        <hr />
        <div className="flex justify-between text-lg"><span className="font-extrabold text-navy">{tc("total")}</span><Price usd={total} className="font-black text-navy" /></div>
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <button className="btn-gold w-full" disabled={pending}>
          {pending ? "…" : t("placeOrder")}
        </button>
      </aside>
    </form>
  );
}
