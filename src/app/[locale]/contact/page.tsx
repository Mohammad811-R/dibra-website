import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/lib/routes";
import { SimplePage } from "@/components/site/SimplePage";
import { Eyebrow } from "@/components/home/Hero";
import { WhatsAppIcon } from "@/components/site/WhatsAppFab";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contactPage" });
  return { title: `${t("metaTitle")} · ${locale === "ar" ? "دِبرة" : "Dibra"}`, description: t("body") };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contactPage");
  const rows: [string, React.ReactNode][] = [
    [t("whatsapp"), <a key="w" className="wlink" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" dir="ltr">{PHONE_DISPLAY}</a>],
    [t("phone"), <a key="p" className="wlink" href={`tel:+${WHATSAPP_NUMBER}`} dir="ltr">{PHONE_DISPLAY}</a>],
    [t("email"), <a key="e" className="wlink" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>],
    [t("workshop"), t("workshopValue")],
    [t("hours"), t("hoursValue")],
  ];
  return (
    <SimplePage>
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h1 className="wh1">{t("title")}</h1>
      <p className="wp">{t("body")}</p>
      <div><a className="wbtn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" style={{ gap: 12 }}><WhatsAppIcon size={20} />{t("whatsappCta")}</a></div>
      <dl style={{ margin: "20px 0 0", borderTop: "1px solid var(--line)" }}>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
            <dt className="s" style={{ fontSize: 14 }}>{k}</dt>
            <dd className="t" style={{ margin: 0, fontWeight: 400, fontSize: 16 }}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="s" style={{ fontSize: 13 }}>{t("note")}</p>
    </SimplePage>
  );
}
