"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { Corner, Figure } from "@/components/home/Sections";
import { IconNeedle } from "@/components/brand/Icons";
import { OrderBar } from "./OrderChrome";
import { ScanLive } from "./ScanLive";
import { useOrder } from "@/state/orderStore";

export function ScanSide() {
  const t = useTranslations("order.scan");
  const pose = (side: boolean, label: string, note: string) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "18px 10px 20px", border: "1px solid var(--line)", background: "var(--tin)" }}>
      <span className="lbl" style={{ color: "var(--kohl)" }}>{label}</span>
      <span style={{ position: "relative", display: "inline-flex", padding: 12 }}>
        <Figure side={side} stroke="#18181B" width={84} />
        <Corner pos="ts" size={16} /><Corner pos="te" size={16} /><Corner pos="bs" size={16} /><Corner pos="be" size={16} />
      </span>
      <span className="s" style={{ textAlign: "center", fontSize: 13.5, lineHeight: 1.5 }}>{note}</span>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, padding: 24, border: "1px solid var(--line)", background: "var(--juss)" }}>
      <p className="lbl">{t("side")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
        {pose(false, t("front"), t("frontNote"))}
        {pose(true, t("sideLabel"), t("sideNote"))}
      </div>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", paddingTop: 18, borderTop: "1px solid var(--line)" }}>
        <span style={{ color: "var(--sidr-d)" }}><IconNeedle size={24} /></span>
        <span className="s" style={{ fontSize: 14, lineHeight: 1.6 }}>{t("note")}</span>
      </div>
    </div>
  );
}

export function ScanMain() {
  const t = useTranslations("order.scan");
  const steps = useTranslations("scan").raw("steps") as string[];
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toString(window.location.href, { type: "svg", margin: 0, color: { dark: "#18181B", light: "#FFFFFF" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, []);
  return (
    <>
      <p className="lbl">{t("step")}</p>
      <h1 className="wh1" style={{ marginTop: 14 }}>{t("title")}</h1>
      <p className="wp" style={{ marginTop: 12 }}>{t("intro")}</p>
      <ScanLive />
      <div className="scan-qr" style={{ display: "flex", gap: 28, alignItems: "center", marginTop: 20, padding: 24, border: "1px solid var(--line)", background: "var(--juss)", flexWrap: "wrap" }}>
        <div role="img" aria-label={t("qrLabel")} style={{ flex: "none", width: 132, height: 132, padding: 10, background: "#FFFFFF", border: "1px solid var(--line)", boxSizing: "content-box" }} dangerouslySetInnerHTML={{ __html: qr }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0, flex: "1 1 260px" }}>
          <span className="t" style={{ fontSize: 17 }}>{t("computer")}</span>
          <span className="s" style={{ fontSize: 14.5, lineHeight: 1.6 }}>{t("computerBody")}</span>
          <Link className="wlink" href={routes.contact} style={{ marginTop: 6, alignSelf: "flex-start" }}>{t("sendLink")}</Link>
        </div>
      </div>
      <p className="lbl" style={{ marginTop: 40 }}>{t("before")}</p>
      <ol style={{ listStyle: "none", margin: "12px 0 0", padding: 0 }}>
        {steps.map((s, i) => (
          <li key={i} style={{ display: "flex", gap: 18, padding: "14px 0", borderTop: "1px solid var(--line)" }}>
            <span className="f-en-head" aria-hidden="true" style={{ fontSize: 22, lineHeight: 1.1, width: 18, flex: "none", color: "var(--sidr-d)" }}>{i + 1}</span>
            <span className="wps" style={{ fontSize: 15, color: "var(--kohl)" }}>{s}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function ScanBar() {
  const t = useTranslations("order.scan");
  const ready = useOrder((s) => s.scan !== null && s.scan !== undefined);
  return (
    <OrderBar>
      <span role="status" style={{ display: "flex", alignItems: "center", gap: 10, marginInlineEnd: "auto" }}>
        <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: ready ? "var(--sidr)" : "var(--adobe)" }} />
        <span className="s" style={{ fontSize: 14.5 }}>{ready ? t("ready") : t("waiting")}</span>
      </span>
      <Link className="wbtn" href={routes.cut}>{t("continue")}</Link>
    </OrderBar>
  );
}
