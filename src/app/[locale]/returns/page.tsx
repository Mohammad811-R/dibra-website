import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SimplePage } from "@/components/site/SimplePage";
import { PolicySections, type Section } from "@/components/site/PolicySections";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "returnsPage" });
  return { title: t("metaTitle"), description: t("intro") };
}

export default async function ReturnsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("returnsPage");
  return (
    <SimplePage>
      <h1 className="wh1">{t("title")}</h1>
      <p className="s">{t("updated")}</p>
      <p className="wp">{t("intro")}</p>
      <PolicySections sections={t.raw("sections") as Section[]} />
      <p className="s" style={{ fontSize: 13 }}>{t("note")}</p>
    </SimplePage>
  );
}
