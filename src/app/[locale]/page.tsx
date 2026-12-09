import { setRequestLocale } from "next-intl/server";
import { modelsRepo, fabricsRepo } from "@/data";
import { SITE_URL } from "@/lib/site";
import { CONTACT_EMAIL, WHATSAPP_NUMBER } from "@/lib/routes";
import type { Locale } from "@/domain/catalog/types";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/home/Hero";
import { Promises } from "@/components/home/Promises";
import { ClothStrip, Closing, CollarSection, CutsSection, DoorSection, FamilyBand, HowItWorks, ScanSection } from "@/components/home/Sections";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [cuts, swatches] = await Promise.all([modelsRepo.list(), fabricsRepo.swatches()]);
  const l = locale as Locale;
  const ld = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: locale === "ar" ? "دِبرة" : "Dibra",
    description: locale === "ar" ? "دار خياطة نجدية: ثياب مفصّلة على مقاسك ومقاس عيلتك." : "A Najdi tailoring house: thobes made to your measure and your family's.",
    url: `${SITE_URL}/${locale}`,
    image: `${SITE_URL}/og-v2.jpg`,
    email: CONTACT_EMAIL,
    telephone: `+${WHATSAPP_NUMBER}`,
    areaServed: "SA",
    address: { "@type": "PostalAddress", addressLocality: "Riyadh", addressCountry: "SA" },
    priceRange: "SAR 450 - 690",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <AnnouncementBar />
      <Header />
      <main>
        <Hero />
        <Promises />
        <CutsSection cuts={cuts} locale={l} />
        <HowItWorks />
        <ScanSection />
        <FamilyBand />
        <ClothStrip swatches={swatches} locale={l} />
        <CollarSection />
        <DoorSection />
        <Closing />
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
