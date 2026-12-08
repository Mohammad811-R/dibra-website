import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";

export function AnnouncementBar() {
  const t = useTranslations("announce");
  return (
    <div style={{ background: "var(--kohl)" }}>
      <div className="wc w-bar" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, minHeight: 42, paddingTop: 6, paddingBottom: 6 }}>
        <span style={{ fontSize: 13, color: "var(--tin)" }}>{t("text")}</span>
        <Link href={routes.order} className="wlink" style={{ fontSize: 12, letterSpacing: ".16em", color: "var(--juss)", textUnderlineOffset: 4, whiteSpace: "nowrap" }}>
          {t("cta")}
        </Link>
      </div>
    </div>
  );
}
