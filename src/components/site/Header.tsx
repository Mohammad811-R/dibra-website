import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { Logo } from "@/components/brand/Logo";
import { IconBag, IconUser } from "@/components/brand/Icons";
import { LocaleSwitch } from "./LocaleSwitch";
import { MobileMenu } from "./MobileMenu";

const iconBtn = { display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, color: "var(--kohl)" } as const;

type NavKey = "thobes" | "cloth" | "family";

export function Header({ current }: { current?: NavKey } = {}) {
  const t = useTranslations("nav");
  const c = useTranslations("common");
  const locale = useLocale();
  const other = locale === "ar" ? "en" : "ar";
  const cur = (k: NavKey) => (current === k ? { "aria-current": "page" as const, style: { textDecoration: "underline", textUnderlineOffset: 6 } } : {});
  return (
    <header style={{ position: "relative", zIndex: 30, background: "var(--tin)", borderBottom: "1px solid var(--line)" }}>
      <div className="wc" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, height: 84 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <MobileMenu />
          <Link href={routes.home} aria-label={c("homeLabel")} style={{ textDecoration: "none" }}>
            <Logo locale={locale} />
          </Link>
        </div>
        <nav className="w-nav" aria-label={c("mainNav")} style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <Link className="wnav" href={routes.cuts} {...cur("thobes")}>{t("thobes")}</Link>
          <Link className="wnav" href={routes.cloth} {...cur("cloth")}>{t("cloth")}</Link>
          <Link className="wnav" href={{ pathname: routes.home, hash: "how" }}>{t("how")}</Link>
          <Link className="wnav" href={routes.family} {...cur("family")}>{t("family")}</Link>
          <Link className="wnav" href={{ pathname: routes.home, hash: "door" }}>{t("door")}</Link>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <LocaleSwitch
            to={other}
            className={other === "ar" ? "f-ar" : "f-en"}
            style={{ display: "flex", alignItems: "center", height: 44, padding: "0 12px", fontSize: other === "ar" ? 15 : 14.5, color: "var(--kohl)", textDecoration: "none" }}
          >
            {c("otherLanguage")}
          </LocaleSwitch>
          <Link href={routes.account} aria-label={c("account")} style={iconBtn}><IconUser /></Link>
          <Link href={routes.bag} aria-label={c("bag")} style={iconBtn}><IconBag /></Link>
          <Link className="wbtn w-hide-s" href={routes.order} style={{ height: 46, marginInlineStart: 10, padding: "0 24px" }}>
            {t("begin")}
          </Link>
        </div>
      </div>
    </header>
  );
}
