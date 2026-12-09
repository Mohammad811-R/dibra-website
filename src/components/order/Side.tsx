"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Merlons } from "@/components/brand/Merlons";
import type { Cloth, ClothSwatch, Cut, Locale } from "@/domain/catalog/types";
import { lookFor } from "@/domain/order/look";
import { summaryKeys } from "@/domain/order/details";
import { useOrder } from "@/state/orderStore";
import { spinSetFor } from "@/domain/order/spinSet";
import SpinThobe from "./SpinThobe";

export function SidePhoto({ src, alt, position = "50% 50%" }: { src: string; alt: string; position?: string }) {
  return (
    <div style={{ position: "relative" }}>
      <Image quality={90} src={src} alt={alt} width={900} height={1120} priority sizes="(max-width: 980px) 100vw, 460px" style={{ display: "block", width: "100%", height: 560, objectFit: "cover", objectPosition: position }} />
      <div style={{ position: "absolute", insetInline: 0, bottom: -1 }}>
        <Merlons id="side" color="var(--tin)" />
      </div>
    </div>
  );
}

export function useDetailsSummary() {
  const t = useTranslations("order.summary");
  const details = useOrder((s) => s.details);
  const k = summaryKeys(details);
  return `${t(`collar.${k.collar}`)} · ${t(`front.${k.front}`)} · ${t(`cuff.${k.cuff}`)}`;
}

const Ornament = () => (
  <svg aria-hidden="true" viewBox="0 0 42 10" width="42" height="10" style={{ display: "block" }}>
    {[0, 14, 28].map((x) => (
      <g key={x}>
        <path d={`M${x} 10 L${x + 7} 0 L${x + 14} 10 Z`} fill="#A9845B" />
        <path d={`M${x + 5.5} 10 L${x + 7} 6.8 L${x + 8.5} 10 Z`} fill="#ECE2CF" />
      </g>
    ))}
  </svg>
);

/** The thobe photo card with the running summary of the order. */
export function PreviewCard({ cuts, cloths, swatches }: { cuts: Cut[]; cloths: Cloth[]; swatches: ClothSwatch[] }) {
  const t = useTranslations("order.preview");
  const c = useTranslations("cutsPage.collars");
  const locale = useLocale() as Locale;
  const { cut: cutId, tradition, details, cloth: clothId } = useOrder();
  const summary = useDetailsSummary();
  const cut = cuts.find((x) => x.id === cutId) ?? cuts[0];
  const cloth = cloths.find((x) => x.id === clothId) ?? cloths[0];
  const hex = swatches.find((s) => s.colour === cloth.colour)?.hex ?? "#F3F1EB";
  const look = lookFor(cut.id, details, cloth, hex);
  const row = (label: string, value: string) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "16px 24px", borderTop: "1px solid var(--line)" }}>
      <span className="lbl">{label}</span>
      <span className="t" style={{ fontWeight: 400, fontSize: 16 }}>{value}</span>
    </div>
  );
  return (
    <div id="t3d" style={{ display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid var(--line)", background: "var(--juss)" }}>
      <div style={{ padding: "18px 20px", background: "radial-gradient(120% 75% at 50% 34%, #FFFDF8 0%, #F6EFE3 52%, #EADFCB 100%)" }}>
        <SpinThobe
          look={{ base: look.base, mat: look.mat, fit: look.fit, long: details.length === "justAbove", collar: details.collar, set: spinSetFor(details) }}
          rtl={locale === "ar"}
          labels={{ canvas: t("canvasLabel"), turnLeft: t("turnLeft"), turnRight: t("turnRight"), view: t("view"), front: t("front"), side: t("side"), back: t("back"), dragHint: t("dragHint") }}
          header={
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                <span className="lbl" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 L20 7.5 L20 16.5 L12 21 L4 16.5 L4 7.5 Z" /><path d="M4 7.5 L12 12 L20 7.5 M12 12 L12 21" /></svg>
                  <span>{t("label")}</span>
                </span>
                <span className="lbl" style={{ color: "var(--muted)" }}>{t("deg")}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
                <Ornament />
                <span className={locale === "ar" ? "f-ar-head" : "f-en-head"} style={{ fontSize: 20, letterSpacing: locale === "ar" ? 0 : ".14em", textTransform: "uppercase" }}>{cut.name[locale]}</span>
                <Ornament />
              </div>
            </>
          }
        />
      </div>
      {row(t("cut"), `${cut.name[locale]} · ${c(tradition)}`)}
      {row(t("details"), summary)}
      {row(t("cloth"), cloth.name[locale])}
    </div>
  );
}
