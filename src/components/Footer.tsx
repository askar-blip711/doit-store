import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Footer() {
  const t = useTranslations();
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="container grid gap-8 py-10 md:grid-cols-4">
        <div>
          <div className="mb-3 inline-block rounded-xl bg-white p-2">
            <Image src="/logo.png" alt="Doit" width={120} height={120} className="h-24 w-24 object-contain" />
          </div>
          <p className="text-sm font-bold text-gold">{t("brand.tagline")}</p>
          <p className="text-xs tracking-widest text-white/70">{t("brand.taglineEn")}</p>
          <p className="mt-1 text-sm text-white/70">{t("brand.taglineZh")}</p>
        </div>

        <div>
          <h4 className="mb-3 font-extrabold text-gold">{t("nav.services")}</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link href="/services/education">{t("services.education")}</Link></li>
            <li><Link href="/services/trading">{t("services.trading")}</Link></li>
            <li><Link href="/services/logistics">{t("services.logistics")}</Link></li>
            <li><Link href="/services/marketing">{t("services.marketing")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-extrabold text-gold">{t("nav.shop")}</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link href="/products">{t("catalog.title")}</Link></li>
            <li><Link href="/products?sale=1">{t("home.sale")}</Link></li>
            <li><Link href="/cart">{t("nav.cart")}</Link></li>
            <li><Link href="/account">{t("nav.account")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-extrabold text-gold">{t("footer.contact")}</h4>
          <p className="text-sm text-white/80">support@doit.example</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Doit. {t("footer.rights")}.
      </div>
    </footer>
  );
}
