"use client";
import Image from "next/image";
import { COLLAR_NAME_DETAIL } from "@/lib/photos";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { COLLAR_TRADITIONS, type Cloth, type ClothColour, type ClothSwatch, type Cut, type Locale } from "@/domain/catalog/types";
import { DETAIL_GROUPS, type DetailGroup, type Details } from "@/domain/order/details";
import { cutPrice, totalPrice } from "@/domain/order/pricing";
import { useOrder } from "@/state/orderStore";
import { OrderBar } from "./OrderChrome";
import { useDetailsSummary } from "./Side";

const Check = () => (
  <span style={{ position: "absolute", top: 12, insetInlineEnd: 12, display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: "50%", background: "var(--juss)", color: "var(--kohl)" }}>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 L10 17 L19 7" /></svg>
  </span>
);

/* ---------- Step 1 of 3: the cut ---------- */
export function CutStep({ cuts }: { cuts: Cut[] }) {
  const t = useTranslations("order.cut");
  const tc = useTranslations("cutsPage.collars");
  const c = useTranslations("common");
  const locale = useLocale() as Locale;
  const other: Locale = locale === "ar" ? "en" : "ar";
  const { cut, tradition, set, setTradition, forWhom } = useOrder();
  const summary = useDetailsSummary();
  return (
    <>
      <p className="lbl">{t("step")}</p>
      <h1 className="wh1" style={{ marginTop: 14 }}>{t("title")}</h1>
      <p className="wp" style={{ marginTop: 12 }}>{t("intro")}</p>
      <div role="group" aria-label={t("collarLabel")} style={{ display: "flex", marginTop: 24 }}>
        {COLLAR_TRADITIONS.map((k) => {
          const on = tradition === k;
          return (
            <button key={k} type="button" aria-pressed={on} onClick={() => setTradition(k)} style={{ flex: 1, height: 46, border: 0, borderBottom: on ? "2px solid var(--kohl)" : "1px solid var(--line)", background: "transparent", fontFamily: "var(--f-body)", fontSize: 15, fontWeight: on ? 500 : 400, color: on ? "var(--kohl)" : "var(--muted)", cursor: "pointer" }}>
              {tc(k)}
            </button>
          );
        })}
      </div>
      <div className="o-g2" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 20, marginTop: 24 }}>
        {cuts.map((x) => {
          const on = cut === x.id;
          return (
            <button key={x.id} type="button" className="o-cut" aria-pressed={on} onClick={() => set({ cut: x.id })} style={{ position: "relative", border: on ? "1.5px solid var(--kohl)" : "1px solid var(--line)" }}>
              <Image quality={90} src={x.image.src} alt={x.image.alt[locale]} width={640} height={360} sizes="(max-width: 600px) 100vw, 340px" style={{ display: "block", width: "100%", height: 180, objectFit: "cover", objectPosition: x.image.position ?? "50% 50%" }} />
              {on ? <Check /> : null}
              <span style={{ display: "flex", flexDirection: "column", gap: 8, padding: "18px 20px", flex: 1, boxSizing: "border-box" }}>
                <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                  <span className="wh3" style={{ fontSize: 22 }}>{x.name[locale]}</span>
                  <span className={other === "ar" ? "f-ar-head" : "f-en-head"} lang={other} style={{ fontSize: 18, color: "var(--sidr-d)" }}>{x.name[other]}</span>
                </span>
                <span className="wps">{x.line[locale]}</span>
                <span className="t" style={{ marginTop: "auto", paddingTop: 12, borderTop: "1px solid var(--line)" }}>{c("fromPrice", { price: String(cutPrice(x.fromPrice, forWhom)) })}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, padding: "20px 24px", marginTop: 28, border: "1px solid var(--line)", background: "var(--juss)" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="t" style={{ fontSize: 16 }}>{t("details")}</span>
          <span className="wps">{summary}</span>
        </span>
        <Link className="wlink" href={routes.details}>{t("change")}</Link>
      </div>
    </>
  );
}

export function CutBar({ cuts }: { cuts: Cut[] }) {
  const t = useTranslations("order.cut");
  const cut = useOrder((s) => s.cut);
  const forWhom = useOrder((s) => s.forWhom);
  const price = cutPrice(cuts.find((c) => c.id === cut)?.fromPrice ?? 0, forWhom);
  return (
    <OrderBar>
      <Link className="wbtn" href={routes.details}>{t("continue", { price: String(price) })}</Link>
    </OrderBar>
  );
}

/* ---------- Step 2 of 3: the details ---------- */
const COLLAR_ICONS: Record<string, string> = {
  round3: "M6 18 Q20 26 34 18 L34 12 Q20 19 6 12 Z",
  round35: "M6 18 Q20 26 34 18 L34 10 Q20 17 6 10 Z",
  round4: "M6 18 Q20 26 34 18 L34 8 Q20 15 6 8 Z",
  square: "M6 18 L34 18 L34 9 L6 9 Z",
  qatari: "M6 18 Q20 26 34 18 L36 7 Q20 14 4 7 Z",
  band: "M8 18 Q20 24 32 18 L32 13 Q20 18 8 13 Z",
};
const COLS: Record<DetailGroup, number> = { collar: 3, firmness: 3, collarButtons: 2, front: 3, cuff: 3, pocket: 4, sidePockets: 2, buttons: 3, fit: 3, length: 2 };

export function DetailsStep() {
  const t = useTranslations("order.details");
  const { details, setDetail, resetDetails } = useOrder();
  const groups = Object.keys(DETAIL_GROUPS) as DetailGroup[];
  return (
    <>
      <p className="lbl">{t("step")}</p>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 20, marginTop: 14 }}>
        <h1 className="wh1">{t("title")}</h1>
        <button type="button" className="wlink" onClick={resetDetails} style={{ background: "none", border: 0, padding: 0, cursor: "pointer" }}>{t("reset")}</button>
      </div>
      <div className="o-g2" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", columnGap: 40, marginTop: 24 }}>
        {groups.map((g) => {
          const value = details[g as keyof Details] as string;
          const id = `grp-${g}`;
          return (
            <div key={g} style={{ display: "flex", flexDirection: "column", gap: 10, padding: "20px 0", borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <p className="lbl" id={id} style={{ color: "var(--kohl)" }}>{t(`groups.${g}`)}</p>
                <span className="s" style={{ fontSize: 13.5 }}>{t(`options.${g}.${value}`)}</span>
              </div>
              {g === "firmness" ? <p className="s" style={{ fontSize: 13.5 }}>{t("firmnessNote")}</p> : null}
              <div role="group" aria-labelledby={id} style={{ display: "grid", gridTemplateColumns: `repeat(${COLS[g]}, minmax(0, 1fr))`, gap: 8 }}>
                {DETAIL_GROUPS[g].map((opt) => (
                  <button key={opt} type="button" className="opt" aria-pressed={value === opt} onClick={() => setDetail(g, opt as never)}>
                    {g === "collar" ? (
                      <svg aria-hidden="true" viewBox="0 0 40 28" width="40" height="28" fill="none" stroke="#18181B" strokeWidth="1.4" strokeLinejoin="round"><path d={COLLAR_ICONS[opt]} /></svg>
                    ) : null}
                    <span>{t(`options.${g}.${opt}`)}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 10, padding: "20px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
            <Image src={COLLAR_NAME_DETAIL.src} alt={t("monogramImageAlt")} width={COLLAR_NAME_DETAIL.width} height={COLLAR_NAME_DETAIL.height} quality={90} sizes="120px" style={{ display: "block", width: 120, height: 120, objectFit: "cover", flex: "none", border: "1px solid var(--line)", boxSizing: "border-box" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <p className="lbl" style={{ color: "var(--kohl)" }}>{t("monogramTitle")}</p>
                <span className="s" style={{ fontSize: 13.5 }}>{t("monogramPrice")}</span>
              </div>
              <p className="wps">{t("monogramBody")}</p>
            </div>
          </div>
          <label className="lbl" htmlFor="mono" style={{ marginTop: 6 }}>{t("monogramLabel")}</label>
          <input
            className="fld f-ar-head"
            id="mono"
            lang="ar"
            dir="rtl"
            maxLength={24}
            value={details.monogram}
            placeholder={t("monogramPlaceholder")}
            onChange={(e) => setDetail("monogram", e.target.value)}
            style={{ fontSize: 22, maxWidth: 420 }}
          />
        </div>
      </div>
    </>
  );
}

export function DetailsBar() {
  const t = useTranslations("order.details");
  return (
    <OrderBar>
      <Link className="wbtn" href={routes.orderCloth}>{t("continue")}</Link>
    </OrderBar>
  );
}

/* ---------- Step 3 of 3: the cloth ---------- */
export function useTotal(cuts: Cut[], cloths: Cloth[]) {
  const { cut, cloth, details, forWhom } = useOrder();
  const base = cutPrice(cuts.find((c) => c.id === cut)?.fromPrice ?? 0, forWhom);
  const addOn = cloths.find((c) => c.id === cloth)?.addOn ?? 0;
  return totalPrice({ cutBase: base, clothAddOn: addOn, details });
}

export function ClothStep({ cloths, swatches }: { cloths: Cloth[]; swatches: ClothSwatch[] }) {
  const t = useTranslations("order.cloth");
  const locale = useLocale() as Locale;
  const { cloth, set } = useOrder();
  const [colour, setColour] = useState<ClothColour | "all">("all");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cloths.filter((c) => (colour === "all" || c.colour === colour) && (!needle || c.name.en.toLowerCase().includes(needle) || c.name.ar.includes(needle)));
  }, [cloths, colour, q]);
  const price = (c: Cloth) => (c.available ? (c.addOn === 0 ? t("included") : t("addOn", { price: String(c.addOn) })) : t("unavailable"));
  return (
    <>
      <p className="lbl">{t("step")}</p>
      <h1 className="wh1" style={{ marginTop: 14 }}>{t("title")}</h1>
      <p className="wp" style={{ marginTop: 12 }}>{t("intro")}</p>
      <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
        <label style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, height: 48, padding: "0 14px", border: "1px solid var(--line)", background: "var(--juss)" }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="6" /><path d="M16 16 L20.5 20.5" /></svg>
          <span className="sr-only">{t("search")}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} style={{ flex: 1, minWidth: 0, border: 0, background: "transparent", fontFamily: "var(--f-body)", fontSize: 16, outlineOffset: 4 }} />
        </label>
      </div>
      <div role="group" aria-label={t("filter")} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <button type="button" className="chip" aria-pressed={colour === "all"} onClick={() => setColour("all")}>{t("all")}</button>
        {swatches.map((s) => (
          <button key={s.colour} type="button" className="chip" aria-pressed={colour === s.colour} onClick={() => setColour(s.colour)}>
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", background: s.hex, border: "1px solid rgba(24,24,27,.25)" }} />
            {s.name[locale]}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="wps" style={{ marginTop: 24 }}>{t("empty")}</p> : null}
      <div className="o-g3" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14, marginTop: 24 }}>
        {shown.map((c) => {
          const on = cloth === c.id;
          return (
            <div key={c.id} style={{ position: "relative", display: "flex", flexDirection: "column", border: on ? "1.5px solid var(--kohl)" : "1px solid var(--line)", background: "var(--juss)", opacity: c.available ? 1 : 0.6 }}>
              <Image quality={90} src={c.image} alt={t("alt", { name: c.name[locale] })} width={400} height={280} sizes="(max-width: 600px) 50vw, 220px" style={{ display: "block", width: "100%", height: 140, objectFit: "cover" }} />
              <a
                href="#t3d"
                aria-label={t("seeCloser", { name: c.name[locale] })}
                onClick={() => c.available && set({ cloth: c.id })}
                style={{ position: "absolute", top: 8, insetInlineEnd: 8, display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: "rgba(248,244,236,.92)", color: "var(--kohl)" }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 12 C6 6 18 6 21.5 12 C18 18 6 18 2.5 12 Z" /><circle cx="12" cy="12" r="2.6" /></svg>
              </a>
              <button
                type="button"
                aria-pressed={on}
                disabled={!c.available}
                onClick={() => set({ cloth: c.id })}
                style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, padding: "12px 12px 14px", border: 0, background: "transparent", textAlign: "start", font: "inherit", color: "inherit", cursor: c.available ? "pointer" : "not-allowed" }}
              >
                <span className="wh3" style={{ fontSize: 18 }}>{c.name[locale]}</span>
                <span className="s">{t(`mills.${c.mill}`)} · {t(`seasons.${c.season}`)}</span>
                <span className="t" style={{ fontSize: 13.5, marginTop: 6, color: c.addOn === 0 && c.available ? "var(--sidr-d)" : undefined }}>{price(c)}</span>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function ClothBar({ cuts, cloths }: { cuts: Cut[]; cloths: Cloth[] }) {
  const t = useTranslations("order.cloth");
  const total = useTotal(cuts, cloths);
  const router = useRouter();
  const addToBag = useOrder((s) => s.addToBag);
  return (
    <OrderBar>
      <span style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <span className="lbl">{t("total")}</span>
        <span className="wh3" aria-live="polite" style={{ fontSize: 28 }}>{t("totalValue", { price: String(total) })}</span>
      </span>
      <button type="button" className="wbtn" onClick={() => { addToBag(total); router.push(routes.bag); }}>{t("addToBag")}</button>
    </OrderBar>
  );
}
