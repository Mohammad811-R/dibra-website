import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { Merlons } from "@/components/brand/Merlons";
import { FILM } from "@/lib/film";
import { BrandFilm } from "./BrandFilm";

export function Eyebrow({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span aria-hidden="true" style={{ width: 44, height: 1, background: "var(--adobe)" }} />
      <p className="wl" style={color ? { color } : undefined}>{children}</p>
    </div>
  );
}

/** The tagline in the other language, set in that language's heading face. */
export function OtherTagline({ text, size, color = "var(--sidr-d)" }: { text: string; size: number; color?: string }) {
  const locale = useLocale();
  return locale === "ar" ? (
    <p className="f-en-head" lang="en" dir="ltr" style={{ margin: 0, fontSize: size - 4, lineHeight: 1.4, color, textAlign: "right" }}>{text}</p>
  ) : (
    <p className="f-ar-head" lang="ar" dir="rtl" style={{ margin: 0, fontSize: size, lineHeight: 1.5, color, textAlign: "left" }}>{text}</p>
  );
}

export function Hero() {
  const t = useTranslations("hero");
  const f = useTranslations("scan");
  return (
    <section id="top" className="fh" style={{ position: "relative", background: "var(--kohl)", overflow: "hidden" }}>
      {/* Soft, blurred still of the film behind everything, so the dark band carries its colour. */}
      <div aria-hidden="true" className="fh-glow" style={{ position: "absolute", inset: -60, backgroundImage: `url(${FILM.poster})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(48px) brightness(.38) saturate(.8)" }} />
      <div className="wc fh-in" style={{ position: "relative" }}>
        <div className="fh-grid">
          <div className="fh-text">
            <Eyebrow color="var(--on-kohl-2)">{t("eyebrow")}</Eyebrow>
            <h1 className="wh1" style={{ color: "var(--juss)" }}>{t("line1")}<br />{t("line2")}</h1>
            <OtherTagline text={t("other")} size={30} color="var(--on-kohl-2)" />
            <p className="wp" style={{ maxWidth: 520, color: "var(--on-kohl)" }}>{t("body")}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 6 }}>
              <Link className="wbtn lt" href={routes.order}>{t("primary")}</Link>
              <a className="wbtn2 dk" href="#cuts">{t("secondary")}</a>
            </div>
            <p className="wps" style={{ paddingTop: 4, color: "var(--on-kohl)" }}>{t("facts")}</p>
          </div>
          <BrandFilm className="fh-film" label={f("videoLabel")} soundOn={f("soundOn")} soundOff={f("soundOff")} />
        </div>
      </div>
      <div style={{ position: "absolute", insetInline: 0, bottom: -1, zIndex: 3 }}>
        <Merlons id="hero" color="var(--juss)" />
      </div>
    </section>
  );
}
