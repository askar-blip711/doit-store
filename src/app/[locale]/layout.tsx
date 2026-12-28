import WhatsAppButton from "@/components/WhatsAppButton";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cairo, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/queries";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Doit (دويت) – جسرك إلى الصين", template: "%s | Doit دويت" },
  description: "Doit – Your Bridge to China. متجر إلكتروني وخدمات طلاب وتجارة وشحن وتسويق.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = { themeColor: "#0A2A5E", width: "device-width", initialScale: 1 };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  if (!routing.locales.includes(locale as "ar" | "en")) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const [session, settings] = await Promise.all([getSession(), getSettings()]);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${cairo.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-silver">
        <script data-doit="DOIT_THEME_SCRIPT" dangerouslySetInnerHTML={{ __html: `try{var s=localStorage.getItem('theme');var t=(s==='dark'||s==='light')?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');if(!s)localStorage.setItem('theme',t);if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}}catch(e){}` }} />
        <NextIntlClientProvider messages={messages}>
          <Header
            user={session ? { name: session.name, role: session.role } : null}
            freeShippingThreshold={settings.freeShippingThresholdUsd}
          />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <WhatsAppFloat number={settings.whatsapp} />
        </NextIntlClientProvider>
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}
