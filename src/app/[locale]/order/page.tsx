import { getTranslations, setRequestLocale } from "next-intl/server";
import { routes } from "@/lib/routes";
import { OrderHeader, OrderPage, OrderSplit } from "@/components/order/OrderChrome";
import { SidePhoto } from "@/components/order/Side";
import { ForWhomBar, ForWhomStep } from "@/components/order/Steps1";

export default async function ForWhomPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("hero");
  return (
    <OrderPage>
      <OrderHeader back={routes.home} n={1} total={4} />
      <OrderSplit side={<SidePhoto src="/img/photo-hero-hd.jpg" alt={t("imageAlt")} position="50% 70%" />}>
        <ForWhomStep />
      </OrderSplit>
      <ForWhomBar />
    </OrderPage>
  );
}
