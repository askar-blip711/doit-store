import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LayoutDashboard, Package, ShoppingCart, Users , KeyRound } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
  params: paramsPromise,
}: {
  children: ReactNode;
  params: Promise<any>;
})  {
  const {  locale  } = await paramsPromise;

  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const admin = await requireAdmin();

  if (!admin) {
    return (
      <div className="container py-20 text-center">
        <p className="mb-4 font-bold text-red-600">{t("forbidden")}</p>
        <Link href="/account" className="btn-primary">
          {/* login lives on the account page */}
          Login
        </Link>
      </div>
    );
  }

  const nav = [
    { href: "/admin", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/admin/products", label: t("products"), icon: Package },
    { href: "/admin/orders", label: t("orders"), icon: ShoppingCart },
    { href: "/admin/services", label: t("serviceRequests"), icon: Users },
      { href: "/admin/security", label: (locale === "ar" ? "الأمان وكلمة المرور" : "Security & Password"), icon: KeyRound },
  ];

  return (
    <div className="container grid gap-6 py-8 md:grid-cols-[220px_1fr]">
      <aside className="card h-fit p-3">
        <p className="mb-2 px-2 text-xs font-extrabold uppercase tracking-wider text-gold-dark">{t("title")}</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold text-navy hover:bg-silver"
            >
              <Icon size={16} /> {label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
