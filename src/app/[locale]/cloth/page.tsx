import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { fabricsRepo, modelsRepo } from "@/data";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { OrderHydrator } from "@/components/order/OrderChrome";
import { ClothLibrary } from "@/components/cloth/ClothLibrary";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "clothPage" });
  const m = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("metaTitle")} · ${m("title").split(" · ")[0]}`, description: t("intro") };
}

export default async function ClothPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("clothPage");
  const [cuts, cloths, swatches] = await Promise.all([modelsRepo.list(), fabricsRepo.cloths(), fabricsRepo.swatches()]);
  return (
    <>
      <OrderHydrator />
      <AnnouncementBar />
      <Header current="cloth" />
      <main>
        <section style={{ background: "var(--tin)" }}>
          <div className="wc" style={{ paddingTop: 88, paddingBottom: 96 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 720, marginBottom: 32 }}>
              <h1 className="wh1">{t("title")}</h1>
              <p className="wp">{t("intro")}</p>
            </div>
            <ClothLibrary cloths={cloths} swatches={swatches} cuts={cuts} />
            <div className="c-band" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32, marginTop: 72, padding: "36px 40px", border: "1px solid var(--line)", background: "var(--juss)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 620 }}>
                <h2 className="wh3" style={{ margin: 0 }}>{t("bandTitle")}</h2>
                <p className="wps" style={{ margin: 0 }}>{t("bandBody")}</p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                <Link className="wbtn" href={routes.order}>{t("begin")}</Link>
                <Link className="wbtn2" href={routes.cuts}>{t("seeCuts")}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
