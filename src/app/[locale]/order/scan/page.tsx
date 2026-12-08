import { setRequestLocale } from "next-intl/server";
import { routes } from "@/lib/routes";
import { OrderHeader, OrderPage, OrderSplit } from "@/components/order/OrderChrome";
import { ScanBar, ScanMain, ScanSide } from "@/components/order/Scan";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <OrderPage>
      <OrderHeader back={routes.measure} n={2} total={4} />
      <OrderSplit side={<ScanSide />}>
        <ScanMain />
      </OrderSplit>
      <ScanBar />
    </OrderPage>
  );
}
