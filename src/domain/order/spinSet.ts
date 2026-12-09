// Which photo set of the 360° thobe shows. Each of the 45 sets is the same thobe with one collar, one cuff and one
// pocket blended in from the matching photo sheets, so every combination the customer picks shows in full.
import type { Details } from "./details";

export const SPIN_COLLARS = ["round", "square", "qatari", "band", "none"] as const;
export const SPIN_CUFFS = ["plain", "cufflink", "double"] as const;
export const SPIN_POCKETS = ["none", "square", "pointed"] as const;

export function spinSetFor(d: Details): string {
  const collar = d.collar.startsWith("round") ? "round" : d.collar;
  const pocket = d.pocket === "square" || d.pocket === "pointed" ? d.pocket : "none"; // "hidden" = no pocket on show
  return `${collar}-${d.cuff}-${pocket}`;
}
