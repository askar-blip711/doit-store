import { useTranslations } from "next-intl";
import { Briefcase, GraduationCap, Megaphone, Ship } from "lucide-react";
import { Link } from "@/i18n/navigation";

export const SERVICES = [
  { slug: "education", icon: GraduationCap, zh: "留学服务", key: "education" },
  { slug: "trading", icon: Briefcase, zh: "贸易采购", key: "trading" },
  { slug: "logistics", icon: Ship, zh: "国际物流", key: "logistics" },
  { slug: "marketing", icon: Megaphone, zh: "市场营销", key: "marketing" },
] as const;

export default function ServiceStrip() {
  const t = useTranslations("services");
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {SERVICES.map(({ slug, icon: Icon, zh, key }) => (
        <Link
          key={slug}
          href={`/services/${slug}`}
          className="card group flex flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy text-gold transition group-hover:bg-gold group-hover:text-navy">
            <Icon size={24} />
          </span>
          <span className="font-extrabold text-navy">{t(key)}</span>
          <span className="text-xs text-slate-500">{zh}</span>
        </Link>
      ))}
    </div>
  );
}
