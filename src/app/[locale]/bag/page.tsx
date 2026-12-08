import { setRequestLocale } from "next-intl/server";
import { fabricsRepo, modelsRepo } from "@/data";
import { routes } from "@/lib/routes";
import { OrderHeader, OrderPage } from "@/components/order/OrderChrome";
import { BagView } from "@/components/order/BagParts";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [cuts, cloths] = await Promise.all([modelsRepo.list(), fabricsRepo.cloths()]);
  return (
    <OrderPage>
      <OrderHeader back={routes.orderCloth} n={0} total={0} />
      <main style={{ flex: 1 }}>
        <div className="wc" style={{ paddingTop: 48, paddingBottom: 80 }}>
          <BagView cuts={cuts} cloths={cloths} />
        </div>
      </main>
    </OrderPage>
  );
}
