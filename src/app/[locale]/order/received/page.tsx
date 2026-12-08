import { setRequestLocale } from "next-intl/server";
import { modelsRepo } from "@/data";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { OrderHydrator } from "@/components/order/OrderChrome";
import { ReceivedView } from "@/components/order/AfterPay";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const cuts = await modelsRepo.list();
  return (
    <>
      <OrderHydrator />
      <AnnouncementBar />
      <Header />
      <main style={{ flex: 1 }}>
        <div className="wc" style={{ paddingTop: 120, paddingBottom: 120 }}>
          <ReceivedView />
        </div>
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
