"use client";
import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import type { Cloth, Cut, Locale } from "@/domain/catalog/types";
import { useOrder, type BagItem } from "@/state/orderStore";

const fmt = (n: number) => n.toLocaleString("en-US");

export function useLine(cuts: Cut[], cloths: Cloth[]) {
  const t = useTranslations("bag");
  const tc = useTranslations("cutsPage.collars");
  const ts = useTranslations("order.summary");
  const locale = useLocale() as Locale;
  return (i: BagItem) => {
    const cut = cuts.find((c) => c.id === i.cut)!;
    const cloth = cloths.find((c) => c.id === i.cloth)!;
    const tradition = tc(i.tradition) + (i.forWhom === "son" ? (locale === "ar" ? "، " : ", ") + t("junior") : "");
    const parts = [cloth.name[locale], t(`lineCollar.${i.details.collar}`)];
    if (i.details.collar === "none") parts.push(ts("front.tassel"));
    else parts.push(ts(`front.${i.details.front}`));
    parts.push(i.details.monogram.trim() ? t("monogram") : ts(`cuff.${i.details.cuff}`));
    return { cut, cloth, title: `${cut.name[locale]} · ${tradition}`, line: parts.join(" · "), forLabel: t(`for.${i.forWhom}`), locale };
  };
}

export function bagTotals(bag: BagItem[]) {
  const count = bag.reduce((n, i) => n + i.qty, 0);
  const subtotal = bag.reduce((n, i) => n + i.qty * i.unitPrice, 0);
  return { count, subtotal };
}

const Minus = () => <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M6 12 L18 12" /></svg>;
const Plus = () => <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M6 12 L18 12 M12 6 L12 18" /></svg>;
const qtyBtn = { width: 44, height: 44, border: 0, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--kohl)" } as const;

export function BagView({ cuts, cloths }: { cuts: Cut[]; cloths: Cloth[] }) {
  const t = useTranslations("bag");
  const { bag, setQty, removeFromBag, editFromBag, destination } = useOrder();
  const router = useRouter();
  const line = useLine(cuts, cloths);
  const [gift, setGift] = useState(false);
  const [promo, setPromo] = useState("");
  const [promoMsg, setPromoMsg] = useState("");
  const { count, subtotal } = bagTotals(bag);
  const delivery = destination === "riyadh" ? t("deliveryRiyadh") : destination === "saudi" ? t("deliverySaudi") : t("deliveryGulf");

  if (bag.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
        <h1 className="wh1">{t("title")}</h1>
        <p className="wp">{t("empty")}</p>
        <Link className="wbtn" href={routes.order}>{t("emptyCta")}</Link>
      </div>
    );
  }

  return (
    <div className="o-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: 64, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <h1 className="wh1">{t("title")}</h1>
        <ul style={{ display: "flex", flexDirection: "column", marginTop: 8, padding: 0, listStyle: "none" }}>
          {bag.map((i) => {
            const L = line(i);
            return (
              <li key={i.id} style={{ display: "flex", gap: 24, padding: "28px 0", borderBottom: "1px solid var(--line)" }}>
                <Image quality={90} src={L.cut.image.src} alt={L.cut.image.alt[L.locale]} width={300} height={380} style={{ display: "block", width: 150, height: 190, objectFit: "cover", flex: "none", objectPosition: L.cut.image.position ?? "50% 50%" }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
                  <p className="lbl">{L.forLabel}</p>
                  <span className="wh3">{L.title}</span>
                  <span className="wps">{L.line}</span>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: "auto", paddingTop: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)" }}>
                      <button type="button" aria-label={t("oneLess")} onClick={() => setQty(i.id, i.qty - 1)} style={qtyBtn}><Minus /></button>
                      <span className="t" aria-live="polite" style={{ width: 28, textAlign: "center" }}>{i.qty}</span>
                      <button type="button" aria-label={t("oneMore")} onClick={() => setQty(i.id, i.qty + 1)} style={qtyBtn}><Plus /></button>
                    </div>
                    <span className="t" style={{ fontSize: 17 }}>{t("price", { price: fmt(i.qty * i.unitPrice) })}</span>
                  </div>
                  <div style={{ display: "flex", gap: 22 }}>
                    <button type="button" className="lnk-btn" onClick={() => { editFromBag(i.id); router.push(routes.details); }}>{t("edit")}</button>
                    <button type="button" className="lnk-btn" onClick={() => removeFromBag(i.id)}>{t("remove")}</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <label style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 20px", background: "#E1D6C2", marginTop: 24, cursor: "pointer" }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="9" width="16" height="11" /><path d="M3 9 L21 9 M12 9 L12 20 M12 9 C9 4 6 6 8 9 M12 9 C15 4 18 6 16 9" /></svg>
          <span className="wps" style={{ flex: 1, color: "var(--kohl)" }}>{t("gift")}</span>
          <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} style={{ width: 20, height: 20, accentColor: "#18181B" }} />
        </label>
        {gift ? <textarea aria-label={t("giftNote")} placeholder={t("giftNote")} rows={3} style={{ marginTop: 10, padding: 14, border: "1px solid var(--line)", background: "var(--juss)", fontFamily: "var(--f-body)", fontSize: 16 }} /> : null}
        <form onSubmit={(e) => { e.preventDefault(); setPromoMsg(promo.trim() ? t("promoInvalid") : ""); }} style={{ display: "flex", gap: 10, marginTop: 14, maxWidth: 520 }}>
          <label style={{ flex: 1 }}>
            <span className="sr-only">{t("promo")}</span>
            <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder={t("promo")} style={{ boxSizing: "border-box", width: "100%", height: 52, padding: "0 14px", border: "1px solid var(--line)", background: "var(--juss)", fontFamily: "var(--f-body)", fontSize: 16 }} />
          </label>
          <button type="submit" className="wbtn2" style={{ letterSpacing: ".16em", fontSize: 12.5, textTransform: "uppercase" }}>{t("apply")}</button>
        </form>
        {promoMsg ? <p className="s" role="status" style={{ marginTop: 8 }}>{promoMsg}</p> : null}
      </div>
      <div className="o-side" style={{ position: "sticky", top: 24, minWidth: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "24px 28px 28px", border: "1px solid var(--line)", background: "var(--juss)" }}>
          <Row label={t("subtotal", { count })} value={t("price", { price: fmt(subtotal) })} />
          <Row label={delivery} value={t("included")} border />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0 12px" }}>
            <span className="t" style={{ fontSize: 16 }}>{t("total")}</span>
            <span className="wh3" style={{ fontSize: 30 }}>{t("price", { price: fmt(subtotal) })}</span>
          </div>
          <p className="s" style={{ fontSize: 13.5 }}>{t("vat")}</p>
          <Link className="wbtn" href={routes.checkout} style={{ width: "100%", marginTop: 22 }}>{t("checkout")}</Link>
        </div>
      </div>
    </div>
  );
}

export function Row({ label, value, border }: { label: string; value: string; border?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: border ? "1px solid var(--line)" : undefined }}>
      <span className="wps" style={{ color: "var(--ink-2)" }}>{label}</span>
      <span className="t" style={{ fontWeight: 400, fontSize: 16 }}>{value}</span>
    </div>
  );
}
