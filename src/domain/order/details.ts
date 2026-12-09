import type { ClothId, CollarTradition, CutId } from "../catalog/types";

/** The detail groups of a thobe, in the order the details step shows them. */
export const DETAIL_GROUPS = {
  collar: ["round3", "round35", "round4", "square", "qatari", "band"],
  firmness: ["soft", "medium", "firm"],
  collarButtons: ["hidden", "visible"],
  front: ["hiddenButtons", "visibleButtons", "hiddenZip"],
  cuff: ["plain", "cufflink", "double"],
  pocket: ["none", "square", "pointed", "hidden"],
  sidePockets: ["hidden", "visible"],
  buttons: ["pearlResin", "hornLook", "pressStud"],
  fit: ["relaxed", "classic", "close"],
  length: ["ankle", "justAbove"],
} as const;

export type DetailGroup = keyof typeof DETAIL_GROUPS;
export type CollarStyle = (typeof DETAIL_GROUPS)["collar"][number] | "none";
export type Details = { [G in Exclude<DetailGroup, "collar">]: (typeof DETAIL_GROUPS)[G][number] } & {
  collar: CollarStyle;
  /** Name embroidered inside the collar; empty for none. */
  monogram: string;
};

export const DEFAULT_DETAILS: Details = {
  collar: "round35",
  firmness: "medium",
  collarButtons: "hidden",
  front: "hiddenButtons",
  cuff: "plain",
  pocket: "square",
  sidePockets: "hidden",
  buttons: "pearlResin",
  fit: "classic",
  length: "ankle",
  monogram: "",
};

/** Each collar tradition starts from its own collar and cuff. */
export function detailsForTradition(t: CollarTradition): Details {
  switch (t) {
    case "qatari":
      return { ...DEFAULT_DETAILS, collar: "qatari", cuff: "cufflink" };
    case "emirati":
      return { ...DEFAULT_DETAILS, collar: "none" };
    case "kuwaiti":
      return { ...DEFAULT_DETAILS, collar: "band" };
    default:
      return { ...DEFAULT_DETAILS };
  }
}

/** The short summary used on the cut step and in the side panel. */
export function summaryKeys(d: Details): { collar: string; front: string; cuff: string } {
  const collar =
    d.collar === "none" ? "none" : d.collar.startsWith("round") ? "round" : d.collar;
  const front = d.collar === "none" ? "tassel" : d.front;
  return { collar, front, cuff: d.cuff };
}

export const MONOGRAM_PRICE = 25;

/** What each model starts with, before the customer changes anything. The cut's own width and length come from CUT_FIT in look.ts. */
export const CUT_START: Record<CutId, { details: Partial<Details>; cloth?: ClothId }> = {
  majlis: { details: { collar: "round35", pocket: "square" } },
  malka: { details: { collar: "square", cuff: "cufflink" }, cloth: "pearl-fine" },
  eid: { details: {} },
  jumuah: { details: { collar: "round3", pocket: "hidden" } },
  dawam: { details: { pocket: "hidden" } },
  barr: { details: {}, cloth: "mountain-wool" },
};

/** The details a new order starts with for this cut and collar tradition. A non-Saudi tradition keeps its own collar and cuff. */
export function startDetails(cut: CutId, t: CollarTradition, monogram = ""): Details {
  const base = detailsForTradition(t);
  const own = CUT_START[cut].details;
  const merged: Details = t === "saudi" ? { ...base, ...own } : { ...base, ...own, collar: base.collar, cuff: base.cuff };
  return { ...merged, monogram };
}
