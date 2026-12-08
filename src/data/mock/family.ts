import type { FamilyMember } from "@/domain/family/types";

/** Demo family from boards 40/54 (copy verbatim). Real data comes from the account later. */
export const SELF_INITIAL = { en: "A", ar: "ع" };

export const FAMILY: FamilyMember[] = [
  {
    id: "father", relation: "father",
    initial: { en: "S", ar: "س" }, chip: { en: "Father", ar: "أبوك" }, title: { en: "Your father", ar: "أبوك" },
    measureNote: { en: "Measured at home in Riyadh, Shawwal 1447.", ar: "انقاس في البيت بالرياض، شوال 1447." },
    thobesNote: { en: "9 thobes · last: Al-Majlis in Ivory Cotton", ar: "9 ثياب · آخرها المجلس بقماش العاج قطن" },
    measure: { personId: "father", method: "tailor", takenAt: "2026-04-05", status: "approved" },
  },
  {
    id: "faisal", relation: "son",
    initial: { en: "F", ar: "ف" }, chip: { en: "Faisal", ar: "فيصل" }, title: { en: "Faisal, 11", ar: "فيصل، 11 سنة" },
    measureNote: { en: "Last measured in Ramadan 1447. Boys his age grow fast.", ar: "آخر مقاس له في رمضان 1447. العيال في عمره يكبرون بسرعة." },
    thobesNote: { en: "6 thobes · his name inside every collar", ar: "6 ثياب · اسمه داخل كل ياقة" },
    measure: { personId: "faisal", method: "scan", takenAt: "2026-03-01", status: "approved" },
  },
  {
    id: "saud", relation: "son",
    initial: { en: "S", ar: "س" }, chip: { en: "Saud", ar: "سعود" }, title: { en: "Saud, 7", ar: "سعود، 7 سنين" },
    measureNote: { en: "His first Dibra thobe: Eid al-Adha 1447.", ar: "أول ثوب له من دِبرة: عيد الأضحى 1447." },
    thobesNote: { en: "2 thobes", ar: "ثوبين" },
    measure: { personId: "saud", method: "tailor", takenAt: "2026-07-20", status: "approved" },
  },
];
