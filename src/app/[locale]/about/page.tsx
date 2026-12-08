import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { SimplePage } from "@/components/site/SimplePage";
import { Eyebrow } from "@/components/home/Hero";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  return { title: `${t("metaTitle")}`, description: t("name") };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("aboutPage");
  const d = await getTranslations("door");
  return (
    <SimplePage width={820}>
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h1 className="wh1">{t("title")}</h1>
      <p className="wh3" style={{ fontStyle: locale === "ar" ? "normal" : "italic" }}>{t("name")}</p>
      <Image quality={90} src="/img/photo-tailor2-hd.jpg" alt={d("imageAlt")} width={1200} height={800} sizes="(max-width: 900px) 100vw, 820px" style={{ width: "100%", height: "auto", aspectRatio: "3 / 2", objectFit: "cover", marginBlock: 12 }} />
      <p className="wp">{t("p1")}</p>
      <p className="wp">{t("p2")}</p>
      <p className="wp">{t("p3")}</p>
      <div style={{ marginTop: 12 }}><Link className="wbtn" href={routes.order}>{t("cta")}</Link></div>
    </SimplePage>
  );
}
