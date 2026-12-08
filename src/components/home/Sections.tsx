import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { COLLAR_NAME_PHOTO } from "@/lib/photos";
import { MONOGRAM_PRICE } from "@/domain/order/details";
import { Mark } from "@/components/brand/Mark";
import { Merlons } from "@/components/brand/Merlons";
import { IconNeedle } from "@/components/brand/Icons";
import type { ClothSwatch, Cut, Locale } from "@/domain/catalog/types";
import { CutCard } from "./CutCard";
import { Eyebrow, OtherTagline } from "./Hero";

const col = { display: "flex", flexDirection: "column" } as const;

function SectionHead({ eyebrow, title, body, link, maxWidth = 640 }: { eyebrow: string; title: string; body?: string; link?: React.ReactNode; maxWidth?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 32, flexWrap: "wrap", marginBottom: 44 }}>
      <div style={{ ...col, gap: 16, maxWidth }}>
        <p className="wl">{eyebrow}</p>
        <h2 className="wh2">{title}</h2>
        {body ? <p className="wp" style={{ maxWidth: 560 }}>{body}</p> : null}
      </div>
      {link}
    </div>
  );
}

export function CutsSection({ cuts, locale }: { cuts: Cut[]; locale: Locale }) {
  const t = useTranslations("cuts");
  return (
    <section id="cuts" style={{ background: "var(--tin)" }}>
      <div className="wc" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} link={<Link className="wlink" href={routes.order}>{t("link")}</Link>} />
        <div className="w-g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 24 }}>
          {cuts.map((cut) => <CutCard key={cut.id} cut={cut} locale={locale} />)}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const t = useTranslations("how");
  const steps = t.raw("steps") as { title: string; body: string }[];
  return (
    <section id="how" style={{ background: "var(--juss)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      <div className="wc" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div style={{ ...col, gap: 16, maxWidth: 640, marginBottom: 48 }}>
          <p className="wl">{t("eyebrow")}</p>
          <h2 className="wh2">{t("title")}</h2>
        </div>
        <ol className="w-g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 32, listStyle: "none", margin: 0, padding: 0 }}>
          {steps.map((s, i) => (
            <li key={i} style={{ ...col, gap: 14, paddingTop: 22, borderTop: "1.5px solid var(--kohl)" }}>
              <span className="f-en-head" aria-hidden="true" style={{ fontSize: 46, lineHeight: 1 }}>{i + 1}</span>
              <span className="wh3" style={{ fontSize: 23 }}>{s.title}</span>
              <span className="wps">{s.body}</span>
            </li>
          ))}
        </ol>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 48 }}>
          <Link className="wbtn" href={routes.order}>{t("primary")}</Link>
          <a className="wbtn2" href="#door">{t("secondary")}</a>
        </div>
      </div>
    </section>
  );
}

export function Corner({ pos, size = 18 }: { pos: "ts" | "te" | "bs" | "be"; size?: number }) {
  const b = "1.5px solid var(--adobe)";
  const s: React.CSSProperties = { position: "absolute", width: size, height: size };
  if (pos[0] === "t") { s.top = 0; s.borderTop = b; } else { s.bottom = 0; s.borderBottom = b; }
  if (pos[1] === "s") { s.insetInlineStart = 0; s.borderInlineStart = b; } else { s.insetInlineEnd = 0; s.borderInlineEnd = b; }
  return <span aria-hidden="true" style={s} />;
}

export function Figure({ side, stroke = "#F8F4EC", width = 104 }: { side: boolean; stroke?: string; width?: number }) {
  return (
        <svg aria-hidden="true" viewBox="0 0 100 190" width={width} height={Math.round(width * 1.9)} fill="none" stroke={stroke} strokeWidth="1.3" strokeDasharray="3 3" strokeLinejoin="round" style={{ display: "block" }}>
          <circle cx="50" cy="16" r="10" />
          {side ? (
            <>
              <path d="M46 26 L45 32 Q36 36 37 50 L38 112 L40 180 L52 180 L55 112 L57 60 Q60 40 56 32 L54 26" />
              <path d="M44 40 L43 98 L50 99 L52 52" />
            </>
          ) : (
            <path d="M44 26 L44 31 L28 35 Q22 37 21 45 L17 98 L24 99 L30 52 L32 52 L33 112 L36 180 L46 180 L49 118 L51 118 L54 180 L64 180 L67 112 L68 52 L70 52 L76 99 L83 98 L79 45 Q78 37 72 35 L56 31 L56 26" />
          )}
        </svg>
  );
}

function Pose({ side, label }: { side: boolean; label: string }) {
  return (
    <span style={{ ...col, alignItems: "center", gap: 12, opacity: 0.85 }}>
      <span style={{ position: "relative", display: "inline-flex", padding: 14 }}>
        <svg aria-hidden="true" viewBox="0 0 100 190" width="104" height="197" fill="none" stroke="#F8F4EC" strokeWidth="1.3" strokeDasharray="3 3" strokeLinejoin="round" style={{ display: "block" }}>
          <circle cx="50" cy="16" r="10" />
          {side ? (
            <>
              <path d="M46 26 L45 32 Q36 36 37 50 L38 112 L40 180 L52 180 L55 112 L57 60 Q60 40 56 32 L54 26" />
              <path d="M44 40 L43 98 L50 99 L52 52" />
            </>
          ) : (
            <path d="M44 26 L44 31 L28 35 Q22 37 21 45 L17 98 L24 99 L30 52 L32 52 L33 112 L36 180 L46 180 L49 118 L51 118 L54 180 L64 180 L67 112 L68 52 L70 52 L76 99 L83 98 L79 45 Q78 37 72 35 L56 31 L56 26" />
          )}
        </svg>
        <Corner pos="ts" /><Corner pos="te" /><Corner pos="bs" /><Corner pos="be" />
      </span>
      <span className="lbl" style={{ color: "var(--line)" }}>{label}</span>
    </span>
  );
}

export function ScanSection() {
  const t = useTranslations("scan");
  const steps = t.raw("steps") as string[];
  return (
    <section id="scan" style={{ background: "var(--tin)" }}>
      <div className="wc" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="w-split" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.04fr)", gap: 72, alignItems: "center" }}>
          <div style={{ ...col, gap: 20 }}>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h2 className="wh2">{t("title")}</h2>
            <p className="wp" style={{ maxWidth: 540 }}>{t("body")}</p>
            <ol style={{ listStyle: "none", margin: "4px 0 0", padding: 0, maxWidth: 540 }}>
              {steps.map((s, i) => (
                <li key={i} style={{ display: "flex", gap: 18, padding: "14px 0", borderTop: "1px solid var(--line)" }}>
                  <span className="f-en-head" aria-hidden="true" style={{ fontSize: 22, lineHeight: 1.1, width: 18, flex: "none", color: "var(--sidr-d)" }}>{i + 1}</span>
                  <span className="wps" style={{ fontSize: 14.5, color: "var(--kohl)" }}>{s}</span>
                </li>
              ))}
            </ol>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 8 }}>
              <Link className="wbtn" href={routes.scan}>{t("primary")}</Link>
              <Link className="wbtn2" href={routes.measure}>{t("secondary")}</Link>
            </div>
          </div>
          {/* Video slot: shows the poster until the scan film is delivered. */}
          <figure aria-label={t("videoLabel")} style={{ position: "relative", margin: 0, aspectRatio: "5 / 4", background: "var(--kohl)", overflow: "hidden" }}>
            <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 11%" }}>
              <Pose side={false} label={t("front")} />
              <Pose side label={t("side")} />
            </span>
            <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", ...col, alignItems: "center", gap: 14 }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 84, height: 84, borderRadius: "50%", background: "var(--juss)" }}>
                <svg aria-hidden="true" viewBox="0 0 24 24" width="30" height="30" style={{ display: "block" }}><path d="M8 5 L19 12 L8 19 Z" fill="#18181B" /></svg>
              </span>
              <span style={{ fontSize: 15, color: "var(--juss)", whiteSpace: "nowrap" }}>{t("watch")}</span>
            </span>
            <span aria-hidden="true" style={{ position: "absolute", left: 28, right: 28, bottom: 26, height: 2, background: "rgba(248,244,236,.22)" }} />
          </figure>
        </div>
      </div>
    </section>
  );
}

export function FamilyBand() {
  const t = useTranslations("family");
  const people = t.raw("people") as { initial: string; name: string; relation: string; note: string; badge: string }[];
  return (
    <section id="family" style={{ background: "var(--kohl)" }}>
      <Merlons id="fam" color="var(--tin)" />
      <div className="wc" style={{ paddingTop: 88, paddingBottom: 96 }}>
        <div className="w-split" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.02fr)", gap: 80, alignItems: "center" }}>
          <div style={{ ...col, gap: 24 }}>
            <p className="wl" style={{ color: "#C9CCB4" }}>{t("eyebrow")}</p>
            <h2 className="wh2" style={{ color: "var(--juss)" }}>{t("title")}</h2>
            <p className="wp" style={{ color: "var(--on-kohl)", maxWidth: 480 }}>{t("body")}</p>
            <div style={{ paddingTop: 8 }}>
              <Link className="wbtn lt" href={routes.family}>{t("cta")}</Link>
            </div>
          </div>
          <ul style={{ background: "var(--juss)", padding: "8px 28px", margin: 0, listStyle: "none", boxSizing: "border-box" }}>
            {people.map((p, i) => (
              <li key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 0", borderBottom: i < people.length - 1 ? "1px solid var(--line)" : undefined }}>
                <span aria-hidden="true" className="wh3" style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: "none", width: 50, height: 50, borderRadius: "50%", border: "1px solid var(--kohl)", fontSize: 21, lineHeight: 1 }}>{p.initial}</span>
                <span style={{ flex: 1, ...col, gap: 3 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span className="wh3" style={{ fontSize: 21 }}>{p.name}</span>
                    {p.badge ? (
                      <span style={{ padding: "4px 9px", background: "var(--sidr)", color: "var(--juss)", fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{p.badge}</span>
                    ) : null}
                  </span>
                  <span className="wps" style={{ fontSize: 14 }}>{p.relation}</span>
                  <span className="s">{p.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ClothStrip({ swatches, locale }: { swatches: ClothSwatch[]; locale: Locale }) {
  const t = useTranslations("cloth");
  const other: Locale = locale === "ar" ? "en" : "ar";
  return (
    <section id="cloth" style={{ background: "var(--tin)" }}>
      <div className="wc" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} body={t("body")} maxWidth={680} link={<Link className="wlink" href={routes.cloth}>{t("link")}</Link>} />
        <div className="w-g5" style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: "28px 22px" }}>
          {swatches.map((s) => (
            <Link key={s.colour} href={{ pathname: routes.cloth, query: { colour: s.colour } }} style={{ ...col, gap: 10, textDecoration: "none", color: "var(--kohl)" }}>
              <Image quality={90} src={s.image} alt={t("alt", { name: s.name[locale] })} width={400} height={300} sizes="(max-width: 600px) 50vw, 220px" style={{ display: "block", width: "100%", height: 150, objectFit: "cover", border: "1px solid var(--line)", boxSizing: "border-box" }} />
              <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                <span className="t" style={{ fontSize: 16 }}>{s.name[locale]}</span>
                <span className={other === "ar" ? "f-ar" : "f-en"} lang={other} style={{ fontSize: other === "ar" ? 14.5 : 13.5, color: "var(--muted)" }}>{s.name[other]}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CollarSection() {
  const t = useTranslations("collar");
  return (
    <section id="collar" style={{ background: "var(--juss)", borderTop: "1px solid var(--line)" }}>
      <div className="wc" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="w-split" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 72, alignItems: "center" }}>
          <div style={{ ...col, gap: 22 }}>
            <p className="wl">{t("eyebrow")}</p>
            <h2 className="wh2">{t("title")}</h2>
            <p className="wp" style={{ maxWidth: 480 }}>{t("body", { price: String(MONOGRAM_PRICE) })}</p>
            <p className="wps" style={{ maxWidth: 480, padding: "18px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>{t("note")}</p>
            <div><Link className="wbtn" href={routes.order}>{t("cta")}</Link></div>
          </div>
          <Image src={COLLAR_NAME_PHOTO.src} alt={t("imageAlt")} width={COLLAR_NAME_PHOTO.width} height={COLLAR_NAME_PHOTO.height} quality={90} sizes="(max-width: 980px) 100vw, 560px" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 5", objectFit: "cover", objectPosition: "50% 30%" }} />
        </div>
      </div>
    </section>
  );
}

export function DoorSection() {
  const t = useTranslations("door");
  return (
    <section id="door" style={{ background: "var(--juss)", borderTop: "1px solid var(--line)" }}>
      <div className="wc">
        <div className="w-split" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 72, alignItems: "center" }}>
          <Image quality={90} src="/img/photo-tailor2-hd.jpg" alt={t("imageAlt")} width={1000} height={1040} sizes="(max-width: 980px) 100vw, 560px" style={{ display: "block", width: "100%", height: 520, objectFit: "cover" }} />
          <div style={{ ...col, gap: 22, padding: "56px 0" }}>
            <p className="wl">{t("eyebrow")}</p>
            <h2 className="wh2">{t("title")}</h2>
            <p className="wp" style={{ maxWidth: 480 }}>{t("body")}</p>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "18px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
              <span style={{ color: "var(--sidr-d)" }}><IconNeedle size={24} /></span>
              <p className="wps">{t("note")}</p>
            </div>
            <div><Link className="wbtn" href={routes.tailorVisit}>{t("cta")}</Link></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  const t = useTranslations("closing");
  return (
    <section style={{ background: "var(--tin)" }}>
      <div className="wc" style={{ paddingTop: 104, paddingBottom: 104, ...col, alignItems: "center", gap: 22, textAlign: "center" }}>
        <Mark size={56} />
        <h2 className="wh2" style={{ fontSize: "clamp(30px, 5vw, 46px)" }}>{t("line1")}<br />{t("line2")}</h2>
        <div style={{ width: "100%" }}><CenteredOther text={t("other")} /></div>
        <div style={{ paddingTop: 10 }}><Link className="wbtn" href={routes.order}>{t("cta")}</Link></div>
      </div>
    </section>
  );
}

function CenteredOther({ text }: { text: string }) {
  return (
    <div style={{ textAlign: "center" }} className="[&>p]:!text-center">
      <OtherTagline text={text} size={28} />
    </div>
  );
}
