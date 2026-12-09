"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routes } from "@/lib/routes";

/** The main menu on phones and tablets (the inline links in the header hide below 980 px). */
export function MobileMenu() {
  const t = useTranslations("nav");
  const c = useTranslations("common");
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => { const id = window.setTimeout(() => setOpen(false), 0); return () => window.clearTimeout(id); }, [path]);
  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const link = { display: "flex", alignItems: "center", minHeight: 52, borderTop: "1px solid var(--line)", color: "var(--kohl)", textDecoration: "none", fontSize: 17 } as const;
  return (
    <div className="w-menu">
      <button type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? c("closeMenu") : c("openMenu")} onClick={() => setOpen((o) => !o)} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, border: 0, background: "transparent", color: "var(--kohl)", cursor: "pointer", padding: 0 }}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          {open ? <path d="M6 6 L18 18 M18 6 L6 18" /> : <path d="M4 7 H20 M4 12 H20 M4 17 H20" />}
        </svg>
      </button>
      {open && (
        <nav id="mobile-menu" aria-label={c("mainNav")} style={{ position: "absolute", insetInline: 0, top: "100%", zIndex: 45, background: "var(--tin)", borderBottom: "1px solid var(--line)", boxShadow: "0 18px 30px rgba(24,24,27,.14)", padding: "4px 20px 20px", }}>
          <Link ref={first} href={routes.cuts} style={{ ...link, borderTop: 0 }}>{t("thobes")}</Link>
          <Link href={routes.cloth} style={link}>{t("cloth")}</Link>
          <Link href={{ pathname: routes.home, hash: "how" }} style={link}>{t("how")}</Link>
          <Link href={routes.family} style={link}>{t("family")}</Link>
          <Link href={{ pathname: routes.home, hash: "door" }} style={link}>{t("door")}</Link>
          <Link className="wbtn" href={routes.order} style={{ marginTop: 14, width: "100%", justifyContent: "center", height: 50 }}>{t("begin")}</Link>
        </nav>
      )}
    </div>
  );
}
