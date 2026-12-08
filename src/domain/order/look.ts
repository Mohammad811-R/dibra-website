import type { Cloth, CutId } from "../catalog/types";
import { DETAIL_GROUPS, type Details } from "./details";

/** Translates an order into the shape the 3D preview draws. Pure. */
const COLLAR_3D = { round3: "cR3", round35: "cR35", round4: "cR4", square: "cSq", qatari: "cQa", band: "cBd", none: "cEm" } as const;
const CUT_FIT: Record<CutId, number> = { majlis: 1, malka: 1, eid: 1, jumuah: 1, dawam: 0.94, barr: 1.06 };
const DETAIL_FIT = { relaxed: 1.06, classic: 1, close: 0.94 } as const;

const idx = <G extends keyof typeof DETAIL_GROUPS>(g: G, v: string) => (DETAIL_GROUPS[g] as readonly string[]).indexOf(v);

export function lookFor(cut: CutId, d: Details, cloth: Pick<Cloth, "material" | "dark">, baseHex: string) {
  return {
    collar: COLLAR_3D[d.collar],
    collarBtns: d.collarButtons === "visible",
    front: idx("front", d.front),
    cuff: idx("cuff", d.cuff),
    pocket: idx("pocket", d.pocket),
    side: idx("sidePockets", d.sidePockets),
    len: idx("length", d.length),
    fit: +(CUT_FIT[cut] * DETAIL_FIT[d.fit]).toFixed(3),
    btn: idx("buttons", d.buttons),
    base: baseHex,
    dark: cloth.dark,
    mat: cloth.material,
  };
}
