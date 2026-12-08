"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { COLLAR_TRADITIONS, type CollarTradition, type Cut, type Locale } from "@/domain/catalog/types";
import { CutCard } from "@/components/home/CutCard";

const chip = (on: boolean): React.CSSProperties => ({
  display: "inline-flex", alignItems: "center", boxSizing: "border-box", height: 44, padding: "0 20px",
  border: `1px solid ${on ? "var(--kohl)" : "var(--line)"}`, background: on ? "var(--kohl)" : "var(--juss)",
  color: on ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 14, cursor: "pointer",
});

/** Collar tradition tabs + the six cut cards. The chosen tradition travels into the order. */
export function CutsBrowser({ cuts, locale }: { cuts: Cut[]; locale: Locale }) {
  const t = useTranslations("cutsPage");
  const [collar, setCollar] = useState<CollarTradition>("saudi");
  return (
    <>
      <div role="group" aria-label={t("collarLabel")} style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 40 }}>
        {COLLAR_TRADITIONS.map((c) => (
          <button key={c} type="button" aria-pressed={collar === c} onClick={() => setCollar(c)} style={chip(collar === c)}>
            {t(`collars.${c}`)}
          </button>
        ))}
      </div>
      <div className="w-g3" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 24 }}>
        {cuts.map((cut) => <CutCard key={cut.id} cut={cut} locale={locale} imageHeight={340} collar={collar} />)}
      </div>
    </>
  );
}
