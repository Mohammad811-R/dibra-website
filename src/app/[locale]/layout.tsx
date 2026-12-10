import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IBM_Plex_Sans_Arabic, Jost, Libre_Caslon_Display, Reem_Kufi } from "next/font/google";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { CookieBanner } from "@/components/site/CookieBanner";
import { InstallPrompt } from "@/components/site/InstallPrompt";
import "../globals.css";

const caslon = Libre_Caslon_Display({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-caslon" });
const jost = Jost({ weight: ["400", "500"], subsets: ["latin"], display: "swap", variable: "--font-jost" });
const reem = Reem_Kufi({ weight: ["400", "500"], subsets: ["arabic"], display: "swap", variable: "--font-reem" });
const plexAr = IBM_Plex_Sans_Arabic({ weight: ["400", "500"], subsets: ["arabic"], display: "swap", variable: "--font-plex-ar" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport = { themeColor: "#ECE2CF" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: "Dibra", statusBarStyle: "default" },
    openGraph: {
      type: "website",
      siteName: locale === "ar" ? "دِبرة" : "Dibra",
      title: t("title"),
      description: t("description"),
      locale: locale === "ar" ? "ar_SA" : "en_US",
      images: [{ url: "/og-v4.jpg", width: 1200, height: 630, alt: t("title") }],
    },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description"), images: ["/og-v4.jpg"] },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${caslon.variable} ${jost.variable} ${reem.variable} ${plexAr.variable}`}>
      <body>
        <NextIntlClientProvider>
          {children}
          <WhatsAppFab />
          <CookieBanner />
          <InstallPrompt />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
