import { useTranslations } from "next-intl";
import { Mark } from "./Mark";

/** Logo lockup: mark + wordmark. Wordmark follows the page language. */
export function Logo({ locale, onDark = false }: { locale: string; onDark?: boolean }) {
  const t = useTranslations("common");
  const ink = onDark ? "var(--juss)" : "var(--kohl)";
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Mark size={onDark ? 38 : 34} color={ink} />
      {locale === "ar" ? (
        <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span className="f-ar-head" style={{ fontSize: 26, lineHeight: 1.05, color: ink }}>{t("brand")}</span>
        </span>
      ) : (
        <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span className="f-en" style={{ fontWeight: 500, fontSize: onDark ? 19 : 18, lineHeight: 1, letterSpacing: ".42em", color: ink }}>{t("brand")}</span>
        </span>
      )}
    </span>
  );
}
