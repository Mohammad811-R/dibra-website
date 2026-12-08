/**
 * The AI scan: two phone photos read by Bodygram into body measures.
 * We keep the few a thobe needs, in centimetres. The master tailor turns them into the thobe's measure.
 */

export interface BodyStats {
  heightCm: number;
  weightKg: number;
  age: number;
}

/** The body measures we show and pass to the tailor, in the order we show them (Bodygram names). */
export const SCAN_KEYS = [
  "neckGirth",
  "acrossBackShoulderWidth",
  "bustGirth",
  "waistGirth",
  "hipGirth",
  "outerArmLengthR",
  "wristGirthR",
  "backNeckPointToGroundContoured",
] as const;
export type ScanKey = (typeof SCAN_KEYS)[number];

export interface ScanResult {
  id: string;
  takenAt: string; // ISO date
  stats: BodyStats;
  cm: Partial<Record<ScanKey, number>>;
}

export interface RawMeasurement {
  name: string;
  unit: string;
  value: number;
}

/** What Bodygram accepts (height 50-250 cm, weight 10-200 kg, age 5-90), narrowed to people we make thobes for. */
export const STAT_LIMITS: Record<keyof BodyStats, readonly [number, number]> = {
  heightCm: [100, 230],
  weightKg: [20, 200],
  age: [5, 90],
};

export function statsValid(s: Partial<BodyStats>): s is BodyStats {
  return (Object.keys(STAT_LIMITS) as (keyof BodyStats)[]).every((k) => {
    const v = s[k];
    const [lo, hi] = STAT_LIMITS[k];
    return typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
  });
}

/** Reads a number typed with Western or Arabic-Indic digits, and a dot, comma or Arabic decimal mark. */
export function parseNumber(text: string): number {
  const western = text
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٫,]/g, ".");
  return western === "" || !/^\d+(\.\d+)?$/.test(western) ? NaN : Number(western);
}

const TO_CM: Record<string, number> = { mm: 0.1, cm: 1, m: 100 };

/** Keeps the measures a thobe needs, in centimetres rounded to the nearest half. */
export function toCm(list: RawMeasurement[] | null | undefined): Partial<Record<ScanKey, number>> {
  const keys: readonly string[] = SCAN_KEYS;
  const out: Partial<Record<ScanKey, number>> = {};
  for (const m of list ?? []) {
    if (!m || !keys.includes(m.name)) continue;
    const f = TO_CM[String(m.unit).toLowerCase()];
    if (!f || typeof m.value !== "number" || !Number.isFinite(m.value)) continue;
    out[m.name as ScanKey] = Math.round(m.value * f * 2) / 2;
  }
  return out;
}

/** Bodygram wants millimetres and grams. Our thobes are men's and boys', so gender is male. */
export function toBodygramStats(s: BodyStats) {
  return {
    age: Math.round(s.age),
    gender: "male" as const,
    height: Math.round(s.heightCm * 10),
    weight: Math.round(s.weightKg * 1000),
  };
}
