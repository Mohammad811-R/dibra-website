"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const VISITS = "dibra-visits", DISMISSED = "dibra-install-dismissed";

/** Registers the offline shell, and from the second visit offers "add to home screen" where the browser supports it. */
export function InstallPrompt() {
  const t = useTranslations("install");
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && location.protocol === "https:" && !location.pathname.startsWith("/_f/")) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    let visits = 0;
    try {
      if (!sessionStorage.getItem("dibra-counted")) {
        visits = Number(localStorage.getItem(VISITS) || "0") + 1;
        localStorage.setItem(VISITS, String(visits));
        sessionStorage.setItem("dibra-counted", "1");
      } else visits = Number(localStorage.getItem(VISITS) || "0");
      if (localStorage.getItem(DISMISSED)) return;
    } catch { return; }
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); if (visits >= 2) setShow(true); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!show || !evt) return null;
  const close = () => { try { localStorage.setItem(DISMISSED, "1"); } catch {} setShow(false); };
  return (
    <div role="dialog" aria-label={t("title")} className="ck" style={{ alignItems: "center" }}>
      <p className="wps" style={{ margin: 0, flex: 1, color: "var(--kohl)" }}>{t("body")}</p>
      <div className="ck-btns">
        <button type="button" className="wbtn2" onClick={close}>{t("later")}</button>
        <button type="button" className="wbtn" onClick={async () => { await evt.prompt(); close(); }}>{t("add")}</button>
      </div>
    </div>
  );
}
