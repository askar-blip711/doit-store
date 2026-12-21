import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/queries";
import CheckoutForm from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations("checkout");
  const [s, session] = await Promise.all([getSettings(), getSession()]);
  return (
    <div className="container py-8">
      <h1 className="section-title">{t("title")}</h1>
      <CheckoutForm
        settings={s}
        whatsapp={s.whatsapp}
        defaults={{ name: session?.name ?? "", email: session?.email ?? "" }}
      />
    </div>
  );
}
