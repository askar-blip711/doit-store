import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Check } from "lucide-react";
import { SERVICE_FEATURES, SERVICE_SLUGS, SERVICE_TYPE, type ServiceSlug } from "@/lib/services";
import { SERVICES } from "@/components/ServiceStrip";
import ServiceRequestForm from "@/components/ServiceRequestForm";
import { ShippingCalculator, TrackService } from "@/components/ServiceTools";

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export default async function ServicePage({ params: paramsPromise }: { params: Promise<any> })  {
  const {  locale, slug  } = await paramsPromise;

  if (!SERVICE_SLUGS.includes(slug as ServiceSlug)) notFound();
  setRequestLocale(locale);
  const s = slug as ServiceSlug;
  const t = await getTranslations("services");
  const meta = SERVICES.find((x) => x.slug === s)!;
  const Icon = meta.icon;
  const features = SERVICE_FEATURES[s][locale === "ar" ? "ar" : "en"];
  const showCalc = s === "logistics" || s === "trading";

  return (
    <>
      <section className="bg-gradient-to-br from-navy to-navy-900 py-12 text-white">
        <div className="container flex flex-col items-center gap-4 text-center md:flex-row md:text-start">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold text-navy">
            <Icon size={40} />
          </span>
          <div>
            <h1 className="text-3xl font-black">{t(meta.key)}</h1>
            <p className="mt-1 text-gold">{meta.zh}</p>
            <p className="mt-2 max-w-2xl text-white/80">{t(`${meta.key}Desc`)}</p>
          </div>
        </div>
      </section>

      <div className="container grid gap-6 py-10 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="card p-5">
            <ul className="space-y-3">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-3 font-semibold text-navy">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-dark">
                    <Check size={14} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          {showCalc && <ShippingCalculator />}
        </div>
        <div className="space-y-6">
          <ServiceRequestForm type={SERVICE_TYPE[s]} />
          <TrackService />
        </div>
      </div>
    </>
  );
}
