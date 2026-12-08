import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CONTACT_EMAIL, routes } from "@/lib/routes";
import { Link } from "@/i18n/navigation";
import { SimplePage } from "@/components/site/SimplePage";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacyPage" });
  return { title: t("metaTitle") };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacyPage");
  const sections = t.raw("sections") as { h: string; p: string }[];
  return (
    <SimplePage>
      <h1 className="wh1">{t("title")}</h1>
      <p className="s">{t("updated")}</p>
      {sections.map((s) => (
        <section key={s.h} style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          <h2 className="wh3">{s.h}</h2>
          <p className="wp">{s.p}</p>
        </section>
      ))}
      <p className="wps" dir="ltr" style={{ textAlign: "start" }}>{CONTACT_EMAIL}</p>
      <Link className="wlink" href={routes.deleteAccount} style={{ alignSelf: "flex-start" }}>{t("deleteLink")}</Link>
      <p className="s" style={{ fontSize: 13 }}>{t("note")}</p>
    </SimplePage>
  );
}
