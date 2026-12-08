import { getTranslations, setRequestLocale } from "next-intl/server";
import { fabricsRepo, modelsRepo } from "@/data";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { OrderHydrator, OrderSplit } from "@/components/order/OrderChrome";
import { SidePhoto } from "@/components/order/Side";
import { MakingView } from "@/components/order/AfterPay";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("door");
  const [cuts, cloths] = await Promise.all([modelsRepo.list(), fabricsRepo.cloths()]);
  return (
    <>
      <OrderHydrator />
      <AnnouncementBar />
      <Header />
      <OrderSplit side={<SidePhoto src="/img/photo-tailor2-hd.jpg" alt={t("imageAlt")} />}>
        <MakingView cloths={cloths} />
      </OrderSplit>
      <Footer cuts={cuts} />
    </>
  );
}
