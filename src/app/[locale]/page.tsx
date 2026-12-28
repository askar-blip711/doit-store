import Image from "next/image";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getHomeData } from "@/lib/queries";
import ProductCard from "@/components/ProductCard";
import ServiceStrip from "@/components/ServiceStrip";

export const dynamic = "force-dynamic";

async function Row({ title, href, items }: { title: string; href: string; items: Awaited<ReturnType<typeof getHomeData>>["newest"] }) {
  const t = await getTranslations("home");
  if (!items.length) return null;
  return (
    <section className="container mt-10">
      <div className="flex items-end justify-between">
        <h2 className="section-title">{title}</h2>
        <Link href={href} className="mb-4 text-sm font-bold text-navy underline decoration-gold decoration-2 underline-offset-4">
          {t("viewAll")}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.slice(0, 8).map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations();
  const l = await getLocale();
  const { newest, best, sale, categories, banners } = await getHomeData();
  const banner = banners[0];

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy via-navy-800 to-navy-900 text-white">
        <div className="container grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
          <div>
            <p className="mb-2 text-sm font-bold tracking-widest text-gold">{t("brand.taglineEn")}</p>
            <h1 className="text-3xl font-black leading-tight md:text-5xl">
              {banner ? (l === "ar" ? banner.titleAr : banner.titleEn) : t("home.heroTitle")}
            </h1>
            <p className="mt-4 max-w-lg text-white/80">
              {banner?.subtitleAr || banner?.subtitleEn
                ? l === "ar"
                  ? banner.subtitleAr
                  : banner.subtitleEn
                : t("home.heroSubtitle")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-gold">{t("home.shopNow")}</Link>
              <Link href="/services/trading" className="btn border border-white/40 text-white hover:bg-white/10">
                {t("home.sendRequest")}
              </Link>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="rounded-3xl bg-white p-3 shadow-2xl">
              <Image src="/logo.png" alt="Doit – Your Bridge to China" width={420} height={420} priority className="h-auto w-full max-w-[380px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container -mt-6">
        <ServiceStrip />
      </section>

      {/* Categories */}
      <section className="container mt-10">
        <h2 className="section-title">{t("home.categories")}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-7">
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="group text-center">
              <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full border-2 border-gold/60 bg-white">
                {c.image && (
                  <Image src={c.image} alt={l === "ar" ? c.nameAr : c.nameEn} fill sizes="120px" className="object-cover transition group-hover:scale-110" />
                )}
              </div>
              <span className="mt-2 block text-sm font-bold text-navy">{l === "ar" ? c.nameAr : c.nameEn}</span>
            </Link>
          ))}
        </div>
      </section>

      <Row title={t("home.newArrivals")} href="/products?sort=newest" items={newest} />
      <Row title={t("home.bestSellers")} href="/products?sort=popular" items={best} />
      <Row title={t("home.sale")} href="/products?sale=1" items={sale} />

      {/* Order anything */}
      <section className="container mt-12">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-l from-gold to-gold-light p-8 text-center md:flex-row md:text-start">
          <div className="flex-1">
            <h2 className="text-2xl font-black text-navy">{t("home.orderAnything")}</h2>
            <p className="mt-1 text-navy/80">{t("home.orderAnythingDesc")}</p>
          </div>
          <Link href="/services/trading" className="btn-primary">{t("home.sendRequest")}</Link>
        </div>
      </section>
    </>
  );
}
