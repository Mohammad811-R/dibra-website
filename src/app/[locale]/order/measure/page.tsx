import { getTranslations, setRequestLocale } from "next-intl/server";
import { routes } from "@/lib/routes";
import { OrderHeader, OrderPage, OrderSplit } from "@/components/order/OrderChrome";
import { SidePhoto } from "@/components/order/Side";
import { MeasureBar, MeasureStep } from "@/components/order/Steps1";

export default async function MeasurePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("door");
  return (
    <OrderPage>
      <OrderHeader back={routes.order} n={2} total={4} />
      <OrderSplit side={<SidePhoto src="/img/photo-tailor2-hd.jpg" alt={t("imageAlt")} />}>
        <MeasureStep />
      </OrderSplit>
      <MeasureBar />
    </OrderPage>
  );
}
