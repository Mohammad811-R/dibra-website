import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { Merlons } from "@/components/brand/Merlons";

export function Eyebrow({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span aria-hidden="true" style={{ width: 44, height: 1, background: "var(--adobe)" }} />
      <p className="wl" style={color ? { color } : undefined}>{children}</p>
    </div>
  );
}

/** The tagline in the other language, set in that language's heading face. */
export function OtherTagline({ text, size }: { text: string; size: number }) {
  const locale = useLocale();
  return locale === "ar" ? (
    <p className="f-en-head" lang="en" dir="ltr" style={{ margin: 0, fontSize: size - 4, lineHeight: 1.4, color: "var(--sidr-d)", textAlign: "right" }}>{text}</p>
  ) : (
    <p className="f-ar-head" lang="ar" dir="rtl" style={{ margin: 0, fontSize: size, lineHeight: 1.5, color: "var(--sidr-d)", textAlign: "left" }}>{text}</p>
  );
}

export function Hero() {
  const t = useTranslations("hero");
  return (
    <section id="top" style={{ background: "var(--tin)" }}>
      <div className="wc" style={{ paddingTop: 72 }}>
        <div className="w-split" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.04fr) minmax(0,1fr)", gap: 72, alignItems: "end" }}>
          <div className="w-heroL" style={{ display: "flex", flexDirection: "column", gap: 26, paddingBottom: 72 }}>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h1 className="wh1">{t("line1")}<br />{t("line2")}</h1>
            <OtherTagline text={t("other")} size={30} />
            <p className="wp" style={{ maxWidth: 520 }}>{t("body")}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 6 }}>
              <Link className="wbtn" href={routes.order}>{t("primary")}</Link>
              <a className="wbtn2" href="#cuts">{t("secondary")}</a>
            </div>
            <p className="wps" style={{ paddingTop: 4 }}>{t("facts")}</p>
          </div>
          <div style={{ position: "relative" }}>
            <Image quality={90}
              src="/img/photo-hero-hd.jpg"
              alt={t("imageAlt")}
              width={1200}
              height={1280}
              priority
              sizes="(max-width: 980px) 100vw, 560px"
              style={{ display: "block", width: "100%", height: 640, objectFit: "cover", objectPosition: "50% 70%" }}
            />
            <div style={{ position: "absolute", insetInline: 0, bottom: -1 }}>
              <Merlons id="hero" color="var(--juss)" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
