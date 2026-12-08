import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CONTACT_EMAIL, WHATSAPP_NUMBER } from "@/lib/routes";
import { SimplePage } from "@/components/site/SimplePage";
import { PolicySections, type Section } from "@/components/site/PolicySections";
import { WhatsAppIcon } from "@/components/site/WhatsAppFab";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "deletePage" });
  return { title: t("metaTitle"), description: t("intro") };
}

/** How to ask for an account to be deleted (app stores and the PDPL want a public page for it). */
export default async function DeleteAccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("deletePage");
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t("waText"))}`;
  const mail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t("emailSubject"))}`;
  return (
    <SimplePage>
      <h1 className="wh1">{t("title")}</h1>
      <p className="wp">{t("intro")}</p>
      <PolicySections sections={t.raw("sections") as Section[]} />
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 12 }}>
        {WHATSAPP_NUMBER ? (
          <a className="wbtn" href={wa} target="_blank" rel="noopener noreferrer" style={{ gap: 12 }}><WhatsAppIcon size={20} />{t("ctaWhatsapp")}</a>
        ) : null}
        <a className="wbtn2" href={mail}>{t("ctaEmail")}</a>
      </div>
      <p className="s" style={{ fontSize: 13 }}>{t("note")}</p>
    </SimplePage>
  );
}
