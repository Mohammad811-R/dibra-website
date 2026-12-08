import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { modelsRepo } from "@/data";
import type { Locale } from "@/domain/catalog/types";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Eyebrow } from "@/components/home/Hero";
import { Closing } from "@/components/home/Sections";
import { IconNeedle } from "@/components/brand/Icons";
import { CutsBrowser } from "@/components/cuts/CutsBrowser";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cutsPage" });
  const m = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("eyebrow")} · ${m("title").split(" · ")[0]}`, description: t("intro") };
}

export default async function CutsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("cutsPage");
  const cuts = await modelsRepo.list();
  return (
    <>
      <AnnouncementBar />
      <Header current="thobes" />
      <main>
        <section id="cuts" style={{ background: "var(--tin)" }}>
          <div className="wc" style={{ paddingTop: 88, paddingBottom: 96 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 720, marginBottom: 36 }}>
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <h1 className="wh1">{t("title")}</h1>
              <p className="wp">{t("intro")}</p>
            </div>
            <CutsBrowser cuts={cuts} locale={locale as Locale} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap", marginTop: 32, padding: "22px 28px", border: "1px solid var(--line)", background: "var(--juss)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
                <p className="wl">{t("detailsLabel")}</p>
                <p className="wps" style={{ color: "var(--kohl)" }}>{t("detailsValue")}</p>
              </div>
              <Link className="wlink" href={routes.details}>{t("change")}</Link>
            </div>
          </div>
        </section>
        <section style={{ background: "var(--juss)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
          <div className="wc" style={{ paddingTop: 72, paddingBottom: 72 }}>
            <div className="w-split" style={{ display: "grid", gridTemplateColumns: "auto minmax(0,1fr) auto", gap: 40, alignItems: "center" }}>
              <span style={{ color: "var(--sidr-d)" }}><IconNeedle size={40} /></span>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 680 }}>
                <p className="wh3">{t("tailorNote")}</p>
                <p className="wps">{t("facts")}</p>
              </div>
              <div><Link className="wbtn" href={routes.order}>{t("cta")}</Link></div>
            </div>
          </div>
        </section>
        <Closing />
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
