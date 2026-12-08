"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { COLLAR_TRADITIONS, type CollarTradition, type CutId } from "@/domain/catalog/types";
import type { MeasureMethod, Relation } from "@/domain/order/measure";
import { useOrder, type Destination } from "@/state/orderStore";
import { IconChevron, IconNeedle, IconPhone, IconThobe } from "@/components/brand/Icons";
import { OrderBar } from "./OrderChrome";

const RELATIONS: Relation[] = ["self", "father", "son", "other"];
const DESTINATIONS: Destination[] = ["riyadh", "saudi", "gulf"];
const CUT_IDS: CutId[] = ["majlis", "malka", "eid", "jumuah", "dawam", "barr"];

const choice = (on: boolean): React.CSSProperties => ({
  height: 52, border: `1px solid ${on ? "var(--kohl)" : "var(--line)"}`, background: on ? "var(--kohl)" : "var(--juss)",
  color: on ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 15, cursor: "pointer",
});

export function ForWhomStep() {
  const t = useTranslations("order.forWhom");
  const { forWhom, destination, wearOn, set, setTradition } = useOrder();

  // A cut card or collar tab on another page can start the order with its choice.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const cut = q.get("cut") as CutId | null;
    const collar = q.get("collar") as CollarTradition | null;
    const apply = () => {
      if (cut && CUT_IDS.includes(cut)) useOrder.getState().set({ cut });
      if (collar && COLLAR_TRADITIONS.includes(collar)) useOrder.getState().setTradition(collar);
    };
    if (useOrder.persist.hasHydrated()) apply();
    else return useOrder.persist.onFinishHydration(apply);
  }, [setTradition]);

  return (
    <>
      <p className="lbl">{t("label")}</p>
      <div className="o-g4" role="group" aria-label={t("label")} style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10, marginTop: 14 }}>
        {RELATIONS.map((r) => (
          <button key={r} type="button" aria-pressed={forWhom === r} onClick={() => set({ forWhom: r })} style={choice(forWhom === r)}>{t(`options.${r}`)}</button>
        ))}
      </div>
      <h1 className="wh2" style={{ marginTop: 44 }}>{t("whereTitle")}</h1>
      <fieldset style={{ display: "flex", flexDirection: "column", marginTop: 10, border: 0, padding: 0 }}>
        <legend className="sr-only">{t("whereTitle")}</legend>
        {DESTINATIONS.map((d) => (
          <label key={d} style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "18px 0", borderBottom: "1px solid var(--line)", cursor: "pointer" }}>
            <input type="radio" name="where" checked={destination === d} onChange={() => set({ destination: d })} style={{ width: 20, height: 20, margin: "2px 0 0", accentColor: "#18181B", flex: "none" }} />
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="t" style={{ fontSize: 16 }}>{t(`where.${d}.title`)}</span>
              <span className="s" style={{ fontSize: 14 }}>{t(`where.${d}.body`)}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 36, maxWidth: 420 }}>
        <label className="lbl" htmlFor="wear">{t("wearLabel")}</label>
        <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid var(--kohl)" }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="15" /><path d="M4 10 L20 10 M8 3 L8 7 M16 3 L16 7" /></svg>
          <input className="fld" id="wear" value={wearOn} placeholder={t("wearPlaceholder")} onChange={(e) => set({ wearOn: e.target.value })} style={{ border: 0 }} />
        </div>
        <p className="s" style={{ fontSize: 14 }}>{t("wearNote")}</p>
      </div>
    </>
  );
}

export function ForWhomBar() {
  const t = useTranslations("order.forWhom");
  return (
    <OrderBar>
      <Link className="wbtn" href={routes.measure}>{t("continue")}</Link>
    </OrderBar>
  );
}

const IconTape = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><rect x="3" y="8" width="18" height="8" /><path d="M7 8 L7 11 M10 8 L10 12 M13 8 L13 11 M16 8 L16 12" /></svg>
);
const IconDoor = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d="M5 21 L5 3 L19 3 L19 21" /><path d="M3 21 L21 21" /><circle cx="15" cy="12" r="0.9" /></svg>
);
const IconSaved = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d="M6 3 L18 3 L18 21 L12 16 L6 21 Z" /></svg>
);
const IconCheck = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 L10 17 L19 7" /></svg>
);

const METHODS: { id: MeasureMethod; icon: React.ReactNode; wide?: boolean; dashed?: boolean }[] = [
  { id: "scan", icon: <IconPhone /> },
  { id: "copy", icon: <IconThobe /> },
  { id: "tape", icon: <IconTape /> },
  { id: "tailor", icon: <IconDoor />, dashed: true },
  { id: "saved", icon: <IconSaved />, wide: true },
];

export function MeasureStep() {
  const t = useTranslations("order.measure");
  const { measureMethod, set } = useOrder();
  return (
    <>
      <h1 className="wh1">{t("title")}</h1>
      <p className="wp" style={{ marginTop: 12 }}>{t("intro")}</p>
      <div className="o-g2" role="group" aria-label={t("title")} style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16, marginTop: 28 }}>
        {METHODS.map((m) => {
          const on = measureMethod === m.id;
          const border = on ? "1.5px solid var(--kohl)" : m.dashed ? "1px dashed var(--adobe)" : "1px solid var(--line)";
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              onClick={() => set({ measureMethod: m.id })}
              style={{ gridColumn: m.wide ? "1 / -1" : undefined, display: "flex", alignItems: "flex-start", gap: 16, padding: 20, border, background: "var(--juss)", color: "var(--kohl)", textAlign: "start", font: "inherit", cursor: "pointer" }}
            >
              {m.icon}
              <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <span className="t" style={{ fontSize: 16 }}>{t(`methods.${m.id}.title`)}</span>
                  {m.id === "scan" ? <span className="lbl" style={{ padding: "3px 8px", border: "1px solid var(--sidr)", fontSize: 10.5, lineHeight: 1.3 }}>{t("aiBadge")}</span> : null}
                </span>
                <span className="s" style={{ fontSize: 14, lineHeight: 1.5 }}>{t(`methods.${m.id}.body`)}</span>
              </span>
              <span style={{ color: "var(--sidr-d)" }}>{on ? <IconCheck /> : <IconChevron size={20} />}</span>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", paddingTop: 22, borderTop: "1px solid var(--line)", marginTop: 28 }}>
        <span style={{ color: "var(--sidr-d)" }}><IconNeedle size={24} /></span>
        <p className="wps" style={{ color: "var(--ink-2)" }}>{t("note")}</p>
      </div>
    </>
  );
}

export function MeasureBar() {
  const t = useTranslations("order.measure");
  const method = useOrder((s) => s.measureMethod);
  return (
    <OrderBar>
      {method === "scan" ? (
        <Link className="wbtn" href={routes.scan}>{t("beginScan")}</Link>
      ) : (
        <Link className="wbtn" href={routes.cut}>{t("continue")}</Link>
      )}
    </OrderBar>
  );
}
