export type MeasureMethod = "scan" | "copy" | "tape" | "tailor" | "saved";
export type MeasureStatus = "pending_review" | "approved";
export type Relation = "self" | "father" | "son" | "other";

export interface Measure {
  personId: string;
  method: MeasureMethod;
  takenAt: string; // ISO date
  status: MeasureStatus;
}

const SIX_MONTHS_MS = 1000 * 60 * 60 * 24 * 182;

/** A boy's measure older than six months should be renewed (before Eid). */
export function needsRenewal(m: Measure, relation: Relation, now: Date = new Date()): boolean {
  if (relation !== "son") return false;
  return now.getTime() - new Date(m.takenAt).getTime() > SIX_MONTHS_MS;
}
