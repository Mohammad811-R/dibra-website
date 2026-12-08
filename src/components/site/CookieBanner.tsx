"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";

const KEY = "dibra-consent";
type Consent = { analytics: boolean; at: string };

function save(c: Omit<Consent, "at">) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...c, at: new Date().toISOString() }));
  } catch {}
}

/** Consent banner: reject non-essential, customise, accept all. Nothing optional runs before a choice. */
export function CookieBanner() {
  const t = useTranslations("cookies");
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  useEffect(() => {
    try {
      setOpen(!localStorage.getItem(KEY));
    } catch {
      setOpen(true);
    }
  }, []);
  if (!open) return null;
  const done = (a: boolean) => { save({ analytics: a }); setOpen(false); };
  return (
    <section role="region" aria-label={t("title")} className="ck">
      <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1, minWidth: 0 }}>
        <p className="wl">{t("title")}</p>
        <p className="wps" style={{ margin: 0, color: "var(--kohl)" }}>
          {t("body")} <Link className="wlink" href={routes.privacy} style={{ fontSize: 12 }}>{t("more")}</Link>
        </p>
        {custom ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15 }}>
              <input type="checkbox" checked disabled /> {t("essential")} <span className="s">· {t("essentialNote")}</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15 }}>
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> {t("analytics")}
            </label>
          </div>
        ) : null}
      </div>
      <div className="ck-btns">
        <button type="button" className="wbtn2" onClick={() => done(false)}>{t("reject")}</button>
        {custom ? (
          <button type="button" className="wbtn2" onClick={() => done(analytics)}>{t("save")}</button>
        ) : (
          <button type="button" className="wbtn2" onClick={() => setCustom(true)}>{t("customise")}</button>
        )}
        <button type="button" className="wbtn" onClick={() => done(true)}>{t("accept")}</button>
      </div>
    </section>
  );
}
