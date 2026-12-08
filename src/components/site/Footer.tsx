import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { Logo } from "@/components/brand/Logo";
import { Merlons } from "@/components/brand/Merlons";
import type { Cut, Locale } from "@/domain/catalog/types";
import { LocaleSwitch } from "./LocaleSwitch";

export function Footer({ cuts }: { cuts: Cut[] }) {
  const t = useTranslations("footer");
  const c = useTranslations("common");
  const locale = useLocale() as Locale;
  const head = { color: "var(--on-kohl-2)", marginBottom: 12 };
  const on = { padding: "8px 16px", background: "var(--juss)", color: "var(--kohl)", lineHeight: 1.4 };
  const off = { padding: "8px 16px", lineHeight: 1.4 };
  return (
    <footer className="wfoot" style={{ background: "var(--kohl)" }}>
      <Merlons id="foot" color="var(--tin)" />
      <div className="wc" style={{ paddingTop: 64, paddingBottom: 40 }}>
        <div className="w-g4" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <Logo locale={locale} onDark />
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "var(--on-kohl)", maxWidth: 300 }}>{t("about")}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <p className="wl" style={head}>{t("cuts")}</p>
            {cuts.map((cut) => (
              <Link key={cut.id} href={routes.cuts}>{cut.name[locale]}</Link>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <p className="wl" style={head}>{t("order")}</p>
            <Link href={routes.order}>{t("orderLinks.begin")}</Link>
            <Link href={routes.measure}>{t("orderLinks.measure")}</Link>
            <Link href={routes.cloth}>{t("orderLinks.cloth")}</Link>
            <Link href={routes.family}>{t("orderLinks.family")}</Link>
            <Link href={routes.follow}>{t("orderLinks.follow")}</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <p className="wl" style={head}>{t("house")}</p>
            <Link href={routes.contact}>{t("houseLinks.whatsapp")}</Link>
            <Link href={routes.tailorVisit}>{t("houseLinks.door")}</Link>
            <Link href={routes.about}>{t("houseLinks.about")}</Link>
            <Link href={routes.faq}>{t("houseLinks.faq")}</Link>
            <Link href={routes.returns}>{t("houseLinks.returns")}</Link>
            <Link href={routes.terms}>{t("houseLinks.terms")}</Link>
            <Link href={routes.privacy}>{t("houseLinks.privacy")}</Link>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap", marginTop: 48, paddingTop: 22, borderTop: "1px solid #3A3A40" }}>
          <span style={{ fontSize: 13, color: "#B9B0A0" }}>{t("copyright")}</span>
          <span style={{ display: "flex", border: "1px solid #6B665C" }}>
            {(locale === "ar" ? (["ar", "en"] as const) : (["en", "ar"] as const)).map((l) => (
              <LocaleSwitch key={l} to={l} className={l === "ar" ? "f-ar" : "f-en"} style={{ ...(l === locale ? on : off), fontSize: l === "ar" ? 14 : 13 }}>
                {l === locale ? c("thisLanguage") : c("otherLanguage")}
              </LocaleSwitch>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
