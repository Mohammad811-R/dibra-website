import { setRequestLocale } from "next-intl/server";
import { fabricsRepo, modelsRepo } from "@/data";
import { routes } from "@/lib/routes";
import { OrderHeader, OrderPage } from "@/components/order/OrderChrome";
import { CheckoutView } from "@/components/order/Checkout";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [cuts, cloths] = await Promise.all([modelsRepo.list(), fabricsRepo.cloths()]);
  return (
    <OrderPage>
      <OrderHeader back={routes.bag} n={0} total={0} />
      <main style={{ flex: 1 }}>
        <div className="wc" style={{ paddingTop: 48, paddingBottom: 80 }}>
          <CheckoutView cuts={cuts} cloths={cloths} />
        </div>
      </main>
    </OrderPage>
  );
}
