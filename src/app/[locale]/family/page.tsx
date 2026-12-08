import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { modelsRepo } from "@/data";
import { FAMILY, SELF_INITIAL } from "@/data/mock/family";
import type { Locale } from "@/domain/catalog/types";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Eyebrow } from "@/components/home/Hero";
import { OrderHydrator } from "@/components/order/OrderChrome";
import { FamilyBook } from "@/components/family/FamilyBook";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "familyPage" });
  const m = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("eyebrow")} · ${m("title").split(" · ")[0]}`, description: t("body") };
}

function MerlonRow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 70 10" width="70" height="10" style={{ display: "block" }}>
      {[0, 14, 28, 42, 56].map((x) => (
        <g key={x}>
          <path d={`M${x} 10 L${x + 7} 0 L${x + 14} 10 Z`} fill="var(--adobe)" />
          <path d={`M${x + 5.5} 10 L${x + 7} 6.8 L${x + 8.5} 10 Z`} fill="var(--tin)" />
        </g>
      ))}
    </svg>
  );
}

export default async function FamilyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("familyPage");
  const cuts = await modelsRepo.list();
  return (
    <>
      <OrderHydrator />
      <AnnouncementBar />
      <Header current="family" />
      <main>
        <section style={{ background: "var(--tin)" }}>
          <div className="wc" style={{ paddingTop: 88 }}>
            <div className="o-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: 64, alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <Eyebrow>{t("eyebrow")}</Eyebrow>
                <h1 className="wh1">{t("title")}</h1>
                <p className="wp" style={{ maxWidth: 560 }}>{t("body")}</p>
              </div>
              <Image quality={90} src="/img/occ-majlis-hd.jpg" alt={t("imageAlt")} width={1600} height={1110} priority sizes="(max-width: 980px) 100vw, 480px" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "585 / 406", objectFit: "cover" }} />
            </div>
            <FamilyBook members={FAMILY} selfInitial={SELF_INITIAL[locale as Locale]} />
          </div>
        </section>
        <section style={{ background: "var(--tin)" }}>
          <div className="wc" style={{ paddingTop: 104, paddingBottom: 112, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, textAlign: "center" }}>
            <MerlonRow />
            <p className="wh2" style={{ margin: 0, maxWidth: 780 }}>{t("closing")}</p>
          </div>
        </section>
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
