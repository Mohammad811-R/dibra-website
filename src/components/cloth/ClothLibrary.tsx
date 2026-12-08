"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import type { Cloth, ClothColour, ClothId, ClothSwatch, Cut, Locale, Season } from "@/domain/catalog/types";
import { useOrder } from "@/state/orderStore";

const SEASON_FILTERS: Season[] = ["all", "summer", "winter"];

/** Reads ?colour= and ?c= once on load, and keeps ?c= in the address so a close-up can be shared. */
function readQuery() {
  if (typeof window === "undefined") return { colour: null, cloth: null };
  const q = new URLSearchParams(window.location.search);
  return { colour: q.get("colour"), cloth: q.get("c") };
}
function writeCloth(id: ClothId | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("c", id);
  else url.searchParams.delete("c");
  window.history.replaceState(window.history.state, "", url);
}

export function ClothLibrary({ cloths, swatches, cuts }: { cloths: Cloth[]; swatches: ClothSwatch[]; cuts: Cut[] }) {
  const t = useTranslations("order.cloth");
  const p = useTranslations("clothPage");
  const locale = useLocale() as Locale;
  const [colour, setColour] = useState<ClothColour | "all">("all");
  const [season, setSeason] = useState<Season>("all");
  const [showFilter, setShowFilter] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<ClothId | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const { colour: c, cloth } = readQuery();
    if (c && swatches.some((s) => s.colour === c)) setColour(c as ClothColour);
    if (cloth && cloths.some((x) => x.id === cloth)) setOpen(cloth as ClothId);
  }, [cloths, swatches]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cloths.filter(
      (c) =>
        (colour === "all" || c.colour === colour) &&
        (season === "all" || c.season === season || (season === "winter" && c.season === "wool") || (season === "summer" && c.season === "cotton")) &&
        (!needle || c.name.en.toLowerCase().includes(needle) || c.name.ar.includes(needle)),
    );
  }, [cloths, colour, season, q]);

  const price = (c: Cloth) => (c.available ? (c.addOn === 0 ? t("included") : t("addOn", { price: String(c.addOn) })) : t("unavailable"));

  const openCloth = (id: ClothId, el: HTMLElement) => {
    opener.current = el;
    setOpen(id);
    writeCloth(id);
  };
  const close = useCallback(() => {
    setOpen(null);
    writeCloth(null);
    opener.current?.focus();
  }, []);

  const current = open ? cloths.find((c) => c.id === open) : undefined;

  return (
    <>
      <div style={{ display: "flex", gap: 10, maxWidth: 560 }}>
        <label style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, height: 48, padding: "0 14px", border: "1px solid var(--line)", background: "var(--juss)" }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="6" /><path d="M16 16 L20.5 20.5" /></svg>
          <span className="sr-only">{t("search")}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} style={{ flex: 1, minWidth: 0, border: 0, background: "transparent", fontFamily: "var(--f-body)", fontSize: 16, outlineOffset: 4 }} />
        </label>
        <button type="button" aria-expanded={showFilter} aria-controls="season-filter" onClick={() => setShowFilter((v) => !v)} style={{ display: "inline-flex", alignItems: "center", gap: 8, flex: "none", height: 48, padding: "0 16px", border: "1px solid var(--line)", background: showFilter ? "var(--kohl)" : "var(--juss)", color: showFilter ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 14, cursor: "pointer" }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M4 7 H20 M7 12 H17 M10 17 H14" /></svg>
          {t("filter")}
        </button>
      </div>
      {showFilter ? (
        <div id="season-filter" role="group" aria-label={p("season")} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
          {SEASON_FILTERS.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={season === s} onClick={() => setSeason(s)}>
              {s === "all" ? t("all") : t(`seasons.${s}`)}
            </button>
          ))}
        </div>
      ) : null}
      <div role="group" aria-label={t("filter")} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <button type="button" className="chip" aria-pressed={colour === "all"} onClick={() => setColour("all")}>{t("all")}</button>
        {swatches.map((s) => (
          <button key={s.colour} type="button" className="chip" aria-pressed={colour === s.colour} onClick={() => setColour(s.colour)}>
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", background: s.hex, border: "1px solid rgba(24,24,27,.25)" }} />
            {s.name[locale]}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="wps" role="status" style={{ marginTop: 28 }}>{t("empty")}</p> : null}
      <div className="c-g5" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 18, marginTop: 32 }}>
        {shown.map((c) => (
          <button
            key={c.id}
            type="button"
            className="c-card"
            aria-haspopup="dialog"
            onClick={(e) => openCloth(c.id, e.currentTarget)}
            style={{ display: "flex", flexDirection: "column", padding: 0, border: "1px solid var(--line)", background: "var(--juss)", textAlign: "start", font: "inherit", color: "inherit", cursor: "pointer", opacity: c.available ? 1 : 0.6 }}
          >
            <span style={{ position: "relative", display: "block", width: "100%", height: 200 }}>
              <Image quality={90} src={c.image} alt={t("alt", { name: c.name[locale] })} fill sizes="(max-width: 600px) 50vw, (max-width: 980px) 33vw, 260px" style={{ objectFit: "cover" }} />
              <span aria-hidden="true" style={{ position: "absolute", top: 10, insetInlineEnd: 10, display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: "rgba(248,244,236,.92)", color: "var(--kohl)" }}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 12 C6 6 18 6 21.5 12 C18 18 6 18 2.5 12 Z" /><circle cx="12" cy="12" r="2.6" /></svg>
              </span>
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, padding: "14px 14px 16px" }}>
              <span className="wh3" style={{ fontSize: 19 }}>{c.name[locale]}</span>
              <span className="s">{t(`mills.${c.mill}`)} · {t(`seasons.${c.season}`)}</span>
              <span className="t" style={{ fontSize: 14, marginTop: 8, color: c.addOn === 0 && c.available ? "var(--sidr-d)" : undefined }}>{price(c)}</span>
            </span>
          </button>
        ))}
      </div>
      {current ? <ClothSheet cloth={current} cuts={cuts} onClose={close} /> : null}
    </>
  );
}

function ClothSheet({ cloth, cuts, onClose }: { cloth: Cloth; cuts: Cut[]; onClose: () => void }) {
  const t = useTranslations("order.cloth");
  const p = useTranslations("clothPage");
  const locale = useLocale() as Locale;
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const set = useOrder((s) => s.set);
  const [view, setView] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Three crops of the same cloth photo, so the customer can look closer at the weave.
  const crops = [
    { scale: 1, pos: "50% 50%" },
    { scale: 2.2, pos: "30% 35%" },
    { scale: 3.4, pos: "70% 65%" },
  ];
  const crop = crops[view];
  const name = cloth.name[locale];
  const bestFor = cloth.sheet.bestFor.map((id) => cuts.find((c) => c.id === id)?.name[locale]).filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const rows: [string, string][] = [
    [p("feel"), cloth.sheet.feel[locale]],
    [p("weight"), cloth.sheet.weight[locale]],
    [p("mill"), p(`millCountry.${cloth.mill}`)],
    [p("care"), cloth.sheet.care[locale]],
    [p("bestFor"), bestFor],
  ];

  const choose = () => {
    set({ cloth: cloth.id });
    ref.current?.close();
    router.push(routes.order);
  };

  return (
    <dialog
      ref={ref}
      className="c-drawer"
      aria-label={p("closeUpLabel", { name })}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "20px 32px 32px", minHeight: "100%", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p className="lbl">{t(`mills.${cloth.mill}`)} · {t(`seasons.${cloth.season}`)}</p>
          <button type="button" autoFocus aria-label={t("closeLabel")} onClick={() => ref.current?.close()} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, marginInlineEnd: -10, border: 0, background: "transparent", color: "var(--kohl)", cursor: "pointer" }}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M6 6 L18 18 M18 6 L6 18" /></svg>
          </button>
        </div>
        <div style={{ position: "relative", width: "100%", height: 300, overflow: "hidden" }}>
          <Image quality={90} src={cloth.image} alt={t("closeUpAlt", { name })} fill sizes="480px" style={{ objectFit: "cover", objectPosition: crop.pos, transform: `scale(${crop.scale})`, transformOrigin: crop.pos, transition: "transform .35s ease" }} />
        </div>
        <div role="group" aria-label={t("closeUp")} style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {crops.map((c, i) => (
            <button key={i} type="button" aria-pressed={view === i} aria-label={p("detailAlt", { name, n: String(i + 1) })} onClick={() => setView(i)} style={{ position: "relative", height: 72, padding: 0, overflow: "hidden", border: view === i ? "1.5px solid var(--kohl)" : "1px solid var(--line)", background: "var(--tin)", cursor: "pointer" }}>
              <Image quality={90} src={cloth.image} alt="" fill sizes="110px" style={{ objectFit: "cover", objectPosition: c.pos, transform: `scale(${c.scale})`, transformOrigin: c.pos }} />
            </button>
          ))}
          <div className="lbl" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 72, border: "1px solid var(--line)", textAlign: "center" }}>{p("millMark")}</div>
        </div>
        <h2 className="wh2" style={{ marginTop: 4, fontSize: 34 }}>{name}</h2>
        <dl style={{ margin: 0 }}>
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
              <dt className="s" style={{ fontSize: 13.5 }}>{k}</dt>
              <dd className="t" style={{ margin: 0, fontWeight: 400, fontSize: 14.5, textAlign: "end" }}>{v}</dd>
            </div>
          ))}
        </dl>
        {cloth.available ? (
          <button type="button" className="wbtn" onClick={choose} style={{ width: "100%", marginTop: 8 }}>
            {cloth.addOn === 0 ? t("chooseIncluded") : t("choose", { price: t("addOn", { price: String(cloth.addOn) }) })}
          </button>
        ) : (
          <p className="wps" style={{ marginTop: 8 }}>{t("unavailable")}</p>
        )}
      </div>
    </dialog>
  );
}
