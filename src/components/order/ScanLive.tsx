"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { useOrder } from "@/state/orderStore";
import {
  SCAN_KEYS,
  STAT_LIMITS,
  parseNumber,
  statsValid,
  toBodygramStats,
  toCm,
  type BodyStats,
  type RawMeasurement,
  type ScanResult,
} from "@/domain/order/scan";

/** Bodygram's Headless SDK (camera, pose guidance, then the estimate). It defines window.BodygramSDK. */
const SDK_SRC = "https://headless.body2fit.bodygram.com/sdk.umd.js";

type Estimate = { entry?: { id?: string; status?: string; measurements?: RawMeasurement[] | null } | null };
type Sdk = {
  scan: (options: Record<string, unknown>) => Promise<{ front: string; side: string }>;
  getBodygramScannerPlatformPhotoEstimation: (options: Record<string, unknown>) => Promise<Estimate>;
};
type SdkCtor = new (options: Record<string, unknown>) => Sdk;

declare global {
  interface Window {
    BodygramSDK?: SdkCtor;
  }
}

/** The scanner's own screens in Dibra's colours. */
const THEME = {
  layoutBackground: "#F8F4EC",
  buttonRadius: "0px",
  primary: "#18181B",
  primaryForeground: "#F8F4EC",
  loaderColor: "#4F5440",
  loaderTrack: "#CFC2A8",
};

let sdkLoading: Promise<SdkCtor> | null = null;
function loadSdk(): Promise<SdkCtor> {
  if (window.BodygramSDK) return Promise.resolve(window.BodygramSDK);
  sdkLoading ??= new Promise<SdkCtor>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SDK_SRC;
    s.async = true;
    s.onload = () => (window.BodygramSDK ? resolve(window.BodygramSDK) : reject(new Error("sdk")));
    s.onerror = () => {
      sdkLoading = null;
      s.remove();
      reject(new Error("sdk"));
    };
    document.head.appendChild(s);
  });
  return sdkLoading;
}

type Phase = "idle" | "starting" | "scanning" | "reading";
type Problem = "invalid" | "notReady" | "network" | "cancelled" | "failed";
const FIELDS = ["heightCm", "weightKg", "age"] as const;
type Form = Record<(typeof FIELDS)[number], string>;

const cmText = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
const outOfRange = (k: (typeof FIELDS)[number], text: string) => {
  const v = parseNumber(text);
  const [lo, hi] = STAT_LIMITS[k];
  return !(v >= lo && v <= hi);
};

/** Height, weight and age, then Bodygram's camera, then the body measures kept in the order. */
export function ScanLive() {
  const t = useTranslations("order.scan");
  const locale = useLocale();
  const stats = useOrder((s) => s.stats);
  const scan = useOrder((s) => s.scan);
  const set = useOrder((s) => s.set);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [problem, setProblem] = useState<Problem | null>(null);
  // What the person typed; untouched fields show the last numbers kept in the order.
  const [edits, setEdits] = useState<Partial<Form>>({});
  const sdk = useRef<Sdk | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/scan/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { configured: false }))
      .then((j: { configured?: boolean }) => live && setConfigured(Boolean(j.configured)))
      .catch(() => live && setConfigured(false));
    return () => {
      live = false;
    };
  }, []);

  const form: Form = {
    heightCm: edits.heightCm ?? (stats ? String(stats.heightCm) : ""),
    weightKg: edits.weightKg ?? (stats ? String(stats.weightKg) : ""),
    age: edits.age ?? (stats ? String(stats.age) : ""),
  };

  const busy = phase !== "idle";
  const fail = (p: Problem) => {
    setProblem(p);
    setPhase("idle");
  };

  async function begin() {
    const s: Partial<BodyStats> = { heightCm: parseNumber(form.heightCm), weightKg: parseNumber(form.weightKg), age: parseNumber(form.age) };
    if (!statsValid(s)) return fail("invalid");
    set({ stats: s });
    setProblem(null);
    setPhase("starting");

    let token = "";
    let orgId = "";
    try {
      const r = await fetch("/api/scan/token", { method: "POST", cache: "no-store" });
      if (r.status === 503) {
        setConfigured(false);
        return fail("notReady");
      }
      if (!r.ok) return fail("network");
      ({ token, orgId } = (await r.json()) as { token: string; orgId: string });
    } catch {
      return fail("network");
    }

    let client: Sdk;
    try {
      const Ctor = await loadSdk();
      client = sdk.current ??= new Ctor({ clientKey: orgId, locale: locale === "ar" ? "ar" : "en", theme: THEME });
    } catch {
      return fail("network");
    }

    let photos: { front: string; side: string };
    try {
      setPhase("scanning");
      photos = await client.scan({ silhouette: "male", welcomeModal: "how-to-scan" });
      if (!photos?.front || !photos?.side) return fail("cancelled");
    } catch {
      return fail("cancelled");
    }

    try {
      setPhase("reading");
      const res = await client.getBodygramScannerPlatformPhotoEstimation({ token, front: photos.front, side: photos.side, ...toBodygramStats(s) });
      const entry = res?.entry;
      const cm = toCm(entry?.measurements);
      if (entry?.status !== "success" || Object.keys(cm).length === 0) return fail("failed");
      const result: ScanResult = { id: entry.id ?? "", takenAt: new Date().toISOString(), stats: s, cm };
      set({ scan: result, measureMethod: "scan" });
      setPhase("idle");
    } catch {
      fail("failed");
    }
  }

  if (scan && !busy) {
    const rows: [string, number][] = [
      [t("m.height"), scan.stats.heightCm],
      ...SCAN_KEYS.flatMap((k) => (scan.cm[k] == null ? [] : [[t(`m.${k}`), scan.cm[k] as number] as [string, number]])),
    ];
    return (
      <section aria-labelledby="scan-done" style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 28, padding: 24, border: "1.5px solid var(--sidr-d)", background: "var(--juss)" }}>
        <h2 id="scan-done" className="wh3">{t("doneTitle")}</h2>
        <dl className="scan-dl" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", columnGap: 28, margin: 0 }}>
          {rows.map(([label, v]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
              <dt className="s" style={{ fontSize: 14.5 }}>{label}</dt>
              <dd className="t" style={{ margin: 0, fontSize: 16, whiteSpace: "nowrap" }}>
                {cmText(v)} <span className="s" style={{ fontSize: 13 }}>{t("cm")}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="wps" style={{ color: "var(--ink-2)" }}>{t("doneBody")}</p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <Link className="wbtn" href={routes.cut}>{t("continue")}</Link>
          <button type="button" className="wbtn2" onClick={() => set({ scan: null })}>{t("again")}</button>
        </div>
      </section>
    );
  }

  const off = configured === false;
  return (
    <section aria-labelledby="scan-stats" style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 28, padding: 24, border: "1.5px solid var(--kohl)", background: "var(--juss)" }}>
      <p id="scan-stats" className="lbl">{t("statsTitle")}</p>
      <div className="scan-stats" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 18 }}>
        {FIELDS.map((k) => (
          <label key={k} style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
            <span className="s" style={{ fontSize: 14 }}>{t(`stat.${k}`)}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                className="fld"
                inputMode="decimal"
                autoComplete="off"
                dir="ltr"
                value={form[k]}
                onChange={(e) => setEdits({ ...edits, [k]: e.target.value })}
                aria-invalid={problem === "invalid" && outOfRange(k, form[k])}
                disabled={busy}
                style={{ minWidth: 0, textAlign: "center" }}
              />
              <span className="s" style={{ fontSize: 13, flex: "none" }}>{t(`unit.${k}`)}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="s" style={{ fontSize: 13.5, lineHeight: 1.55 }}>{t("statsNote")}</p>
      {problem || off ? (
        <p role="alert" className="wps" style={{ padding: "12px 14px", borderInlineStart: "3px solid var(--adobe)", background: "var(--tin)", color: "var(--kohl)" }}>
          {t(`problem.${problem ?? "notReady"}`)}
          {problem === "notReady" || (off && !problem) ? (
            <>
              {" "}
              <Link className="wlink" href={routes.measure}>{t("otherWay")}</Link>
            </>
          ) : null}
        </p>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <button type="button" className="wbtn" onClick={begin} disabled={busy || off} aria-busy={busy} style={busy || off ? { opacity: 0.55, cursor: "default" } : undefined}>
          {busy ? t(`phase.${phase}`) : t("startScan")}
        </button>
      </div>
      <p className="s" style={{ fontSize: 12.5, lineHeight: 1.5 }}>{t("consent")}</p>
    </section>
  );
}
