import { setRequestLocale } from "next-intl/server";
import { modelsRepo, fabricsRepo } from "@/data";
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
  return (
    <>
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
