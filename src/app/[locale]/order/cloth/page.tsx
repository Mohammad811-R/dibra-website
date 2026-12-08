import { setRequestLocale } from "next-intl/server";
import { fabricsRepo, modelsRepo } from "@/data";
import { routes } from "@/lib/routes";
import { OrderHeader, OrderPage, OrderSplit } from "@/components/order/OrderChrome";
import { PreviewCard } from "@/components/order/Side";
import { ClothBar, ClothStep } from "@/components/order/Steps2";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [cuts, cloths, swatches] = await Promise.all([modelsRepo.list(), fabricsRepo.cloths(), fabricsRepo.swatches()]);
  void cloths; void swatches; void cuts;
  return (
    <OrderPage>
      <OrderHeader back={routes.details} n={3} total={3} />
      <OrderSplit side={<PreviewCard cuts={cuts} cloths={cloths} swatches={swatches} />}>
        <ClothStep cloths={cloths} swatches={swatches} />
      </OrderSplit>
      <ClothBar cuts={cuts} cloths={cloths} />
    </OrderPage>
  );
}
