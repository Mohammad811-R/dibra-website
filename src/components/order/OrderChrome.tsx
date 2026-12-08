"use client";
import { useEffect, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { Logo } from "@/components/brand/Logo";
import { useOrder } from "@/state/orderStore";

/** Loads the saved order from this browser once, after the first render (avoids hydration mismatch). */
export function OrderHydrator() {
  useEffect(() => {
    void useOrder.persist.rehydrate();
  }, []);
  return null;
}

export function OrderHeader({ back, n, total }: { back: string; n: number; total: number }) {
  const t = useTranslations("order");
  const locale = useLocale();
  return (
    <header style={{ background: "var(--tin)", borderBottom: total > 0 ? undefined : "1px solid var(--line)" }}>
      <div className="wc" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", alignItems: "center", height: 84 }}>
        <Link href={back} style={{ justifySelf: "start", display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, fontSize: 14.5, color: "var(--kohl)", textDecoration: "none" }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100" style={{ display: "block", flex: "none" }}><path d="M15 5 L8 12 L15 19" /></svg>
          {t("back")}
        </Link>
        <Link href={routes.home} aria-label={t("homeLabel")} style={{ justifySelf: "center", textDecoration: "none" }}>
          <Logo locale={locale} />
        </Link>
        {total > 0 ? <span style={{ justifySelf: "end", fontSize: 14, letterSpacing: ".08em", color: "var(--muted)" }}>{t("stepOf", { n: String(n), total: String(total) })}</span> : <span />}
      </div>
      {total > 0 ? <div className="wc">
        <div aria-hidden="true" style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} style={{ flex: 1, height: 2, background: i < n ? "var(--kohl)" : "var(--line)" }} />
          ))}
        </div>
      </div> : null}
    </header>
  );
}

export function OrderBar({ children }: { children: ReactNode }) {
  return (
    <div className="o-bar" style={{ position: "sticky", bottom: 0, zIndex: 5, background: "var(--juss)", borderTop: "1px solid var(--line)" }}>
      <div className="wc" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 28, minHeight: 84, paddingTop: 16, paddingBottom: 16, flexWrap: "wrap" }}>
        {children}
      </div>
    </div>
  );
}

/** The two-column order layout: a sticky side panel and the decision. */
export function OrderSplit({ side, children }: { side: ReactNode; children: ReactNode }) {
  return (
    <main style={{ flex: 1 }}>
      <div className="wc" style={{ paddingTop: 48, paddingBottom: 64 }}>
        <div className="o-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: 64, alignItems: "start" }}>
          <div className="o-side" style={{ position: "sticky", top: 24, minWidth: 0 }}>{side}</div>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>{children}</div>
        </div>
      </div>
    </main>
  );
}

export function OrderPage({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--tin)" }}>
      <OrderHydrator />
      {children}
    </div>
  );
}
