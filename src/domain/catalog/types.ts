/** Pure domain types. No React, no DOM. */
export type Locale = "en" | "ar";
export type Localized = Record<Locale, string>;

export type CutId = "majlis" | "malka" | "eid" | "jumuah" | "dawam" | "barr";

export interface Cut {
  id: CutId;
  name: Localized;
  line: Localized;
  /** Base price in SAR (whole riyals). */
  fromPrice: number;
  image: { src: string; alt: Localized; position?: string };
}

export type ClothColour =
  | "pearl" | "ivory" | "sand" | "cloud" | "rock"
  | "mountain" | "coffee" | "sidr" | "night" | "kohl";

export interface ClothSwatch {
  colour: ClothColour;
  name: Localized;
  hex: string;
  image: string;
}

export const COLLAR_TRADITIONS = ["saudi", "qatari", "emirati", "kuwaiti"] as const;
export type CollarTradition = (typeof COLLAR_TRADITIONS)[number];
