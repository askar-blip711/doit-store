import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSettings } from "@/lib/queries";
import CartView from "@/components/CartView";

export const dynamic = "force-dynamic";

export default async function CartPage({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("cart");
  const s = await getSettings();
  return (
    <div className="container py-8">
      <h1 className="section-title">{t("title")}</h1>
      <CartView settings={s} />
    </div>
  );
}
