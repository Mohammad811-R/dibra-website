import type { Localized } from "@/domain/catalog/types";
import type { Measure, Relation } from "@/domain/order/measure";

/** One person in the family book. */
export interface FamilyMember {
  id: string;
  relation: Relation;
  initial: Localized;
  /** Short name for the chip row ("Father", "Faisal"). */
  chip: Localized;
  /** Card title ("Your father", "Faisal, 11"). */
  title: Localized;
  measureNote: Localized;
  thobesNote: Localized;
  measure: Measure;
}
