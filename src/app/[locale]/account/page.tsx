import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { modelsRepo } from "@/data";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { LocaleSwitch } from "@/components/site/LocaleSwitch";
import { IconChevron, IconPhone } from "@/components/brand/Icons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "accountPage" });
  const m = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("metaTitle")} · ${m("title").split(" · ")[0]}`, robots: { index: false } };
}

const rowStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 64, padding: "6px 0", borderBottom: "1px solid var(--line)", textDecoration: "none", color: "var(--kohl)" } as const;

function Row({ href, label, value }: { href: string; label: string; value?: ReactNode }) {
  return (
    <Link href={href} className="a-row" style={rowStyle}>
      <span className="t" style={{ fontWeight: 400, fontSize: 16 }}>{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {value ? <span className="s" style={{ fontSize: 14 }}>{value}</span> : null}
        <IconChevron />
      </span>
    </Link>
  );
}

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("accountPage");
  const cuts = await modelsRepo.list();
  const seg = (on: boolean) => ({ padding: "8px 16px", fontSize: 14, textDecoration: "none", background: on ? "var(--kohl)" : "transparent", color: on ? "var(--juss)" : "var(--kohl)" });
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main>
        <section style={{ background: "var(--tin)" }}>
          <div className="wc" style={{ paddingTop: 88, paddingBottom: 112 }}>
            <div style={{ maxWidth: 720, marginInline: "auto", display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, paddingBottom: 24 }}>
                <span aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 72, height: 72, borderRadius: "50%", background: "var(--kohl)", color: "var(--juss)", fontFamily: "var(--f-head)", fontSize: 30 }}>{t("initial")}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <h1 className="wh2" style={{ fontSize: 40 }}>{t("name")}</h1>
                  <span className="s" style={{ fontSize: 14 }}>{t("since")}</span>
                </span>
              </div>
              <div style={{ borderTop: "1px solid var(--line)" }}>
                <Row href={routes.follow} label={t("commissions")} value={t("commissionsValue")} />
                <Row href={routes.family} label={t("family")} value={t("familyValue")} />
                <Row href={routes.details} label={t("saved")} value={t("savedValue")} />
                <Row href={routes.checkout} label={t("addresses")} value={t("addressesValue")} />
                <Row href={routes.checkout} label={t("payment")} value={<span dir="ltr">{t("paymentValue")}</span>} />
                <Row href={routes.returns} label={t("fit")} />
                <Row href={routes.contact} label={t("notifications")} value={t("notificationsValue")} />
                <div style={{ ...rowStyle }}>
                  <span className="t" style={{ fontWeight: 400, fontSize: 16 }}>{t("language")}</span>
                  <span style={{ display: "flex", border: "1px solid var(--kohl)" }}>
                    <LocaleSwitch to="en" style={seg(locale === "en")}>English</LocaleSwitch>
                    <LocaleSwitch to="ar" style={seg(locale === "ar")}>العربية</LocaleSwitch>
                  </span>
                </div>
                <Row href={routes.faq} label={t("faq")} />
                <Row href={routes.terms} label={t("terms")} />
                <Row href={routes.privacy} label={t("privacy")} />
                <Row href={routes.deleteAccount} label={t("deleteAccount")} />
              </div>
              <Link className="wbtn2" href={routes.contact} style={{ marginTop: 28, width: "100%" }}><IconPhone size={20} />{t("speak")}</Link>
              <Link className="wlink" href={routes.home} style={{ alignSelf: "center", marginTop: 22 }}>{t("signOut")}</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
