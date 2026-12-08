import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SimplePage } from "@/components/site/SimplePage";
import { PolicySections, type Section } from "@/components/site/PolicySections";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "termsPage" });
  return { title: t("metaTitle") };
}

export default async function TermsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("termsPage");
  return (
    <SimplePage>
      <h1 className="wh1">{t("title")}</h1>
      <p className="s">{t("updated")}</p>
      <PolicySections sections={t.raw("sections") as Section[]} />
      <p className="s" style={{ fontSize: 13 }}>{t("note")}</p>
    </SimplePage>
  );
}
