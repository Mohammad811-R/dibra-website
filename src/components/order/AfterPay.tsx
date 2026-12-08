"use client";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import type { Cloth, Locale } from "@/domain/catalog/types";
import { useOrder } from "@/state/orderStore";
import { Mark } from "@/components/brand/Mark";

const MerlonRow = () => (
  <svg aria-hidden="true" viewBox="0 0 84 10" width="84" height="10" style={{ display: "block" }}>
    {[0, 14, 28, 42, 56, 70].map((x) => (
      <g key={x}><path d={`M${x} 10 L${x + 7} 0 L${x + 14} 10 Z`} fill="#A9845B" /><path d={`M${x + 5.5} 10 L${x + 7} 6.8 L${x + 8.5} 10 Z`} fill="#ECE2CF" /></g>
    ))}
  </svg>
);

export function ReceivedView() {
  const t = useTranslations("received");
  const tm = useTranslations("making");
  const order = useOrder((s) => s.orders[0]);
  if (!order) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <p className="wp">{tm("none")}</p>
        <Link className="wbtn" href={routes.order}>{tm("noneCta")}</Link>
      </div>
    );
  }
  const count = order.items.reduce((n, i) => n + i.qty, 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, textAlign: "center" }}>
      <Mark size={72} />
      <MerlonRow />
      <p className="lbl">{t("commission", { no: order.no })}</p>
      <h1 className="wh1">{t("title")}</h1>
      <p className="wp" style={{ maxWidth: 560 }}>{t("body", { count })}</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, paddingTop: 10 }}>
        <Link className="wbtn" href={routes.follow}>{t("follow")}</Link>
        <Link className="wbtn2" href={routes.home}>{t("home")}</Link>
      </div>
    </div>
  );
}

type Stage = "approved" | "cut" | "sewn" | "finished" | "checked" | "onWay";
const STAGES: Stage[] = ["approved", "cut", "sewn", "finished", "checked", "onWay"];
// Mock workshop progress until a real workshop feed is connected.
const CURRENT: Stage = "sewn";

export function MakingView({ cloths }: { cloths: Cloth[] }) {
  const t = useTranslations("making");
  const tr = useTranslations("received");
  const tc = useTranslations("order.cloth");
  const locale = useLocale() as Locale;
  const order = useOrder((s) => s.orders[0]);
  if (!order) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22 }}>
        <h1 className="wh1">{t("title")}</h1>
        <p className="wp">{t("none")}</p>
        <Link className="wbtn" href={routes.order}>{t("noneCta")}</Link>
      </div>
    );
  }
  const first = order.items[0];
  const cloth = cloths.find((c) => c.id === first.cloth)!;
  const named = order.items.find((i) => i.details.monogram.trim());
  const cur = STAGES.indexOf(CURRENT);
  return (
    <>
      <p className="lbl">{tr("commission", { no: order.no })}</p>
      <h1 className="wh1" style={{ marginTop: 14 }}>{t("title")}</h1>
      <p className="wp" style={{ marginTop: 12 }}>{t("eta")}</p>
      <ol style={{ display: "flex", flexDirection: "column", marginTop: 32, padding: 0, listStyle: "none" }}>
        {STAGES.map((s, i) => {
          const done = i < cur;
          const now = i === cur;
          const body =
            s === "cut" ? t("stages.cut.body", { cloth: cloth.name[locale], mill: tc(`mills.${cloth.mill}`) })
            : s === "finished" ? (named ? t("stages.finished.body", { name: named.details.monogram.trim() }) : t("stages.finished.bodyPlain"))
            : t(`stages.${s}.body`);
          return (
            <li key={s} aria-current={now ? "step" : undefined} style={{ display: "flex", gap: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {done ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: "50%", background: "var(--sidr-d)", color: "var(--juss)", flex: "none" }}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 L10 17 L19 7" /></svg>
                  </span>
                ) : now ? (
                  <span style={{ width: 28, height: 28, borderRadius: "50%", border: "2px solid var(--kohl)", boxSizing: "border-box", background: "var(--juss)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                    <span style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--kohl)" }} />
                  </span>
                ) : (
                  <span style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid #A99C84", boxSizing: "border-box", background: "var(--tin)", flex: "none" }} />
                )}
                {i < STAGES.length - 1 ? <span style={{ flex: 1, width: 1, background: done ? "var(--sidr-d)" : "var(--line)", minHeight: 26 }} /> : null}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3, padding: "3px 0 24px" }}>
                <span className="t" style={{ fontSize: 16, color: done || now ? "var(--kohl)" : "var(--muted)", fontWeight: now ? 500 : 400 }}>{t(`stages.${s}.title`)}</span>
                <span className="s" style={{ fontSize: 14 }}>{body}</span>
              </div>
            </li>
          );
        })}
      </ol>
      <div style={{ marginTop: 12 }}>
        <Link className="wbtn2" href={routes.contact}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20 L5.3 16 C2.5 11 6.3 4.5 12 4.5 C16.4 4.5 19.7 7.8 19.7 12 C19.7 17.5 13.5 21 8.4 18.6 Z" /></svg>
          {t("tailor")}
        </Link>
      </div>
    </>
  );
}
