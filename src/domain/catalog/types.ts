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

export type ClothId =
  | "pearl-royal" | "pearl-fine" | "ivory-cotton" | "sand" | "cloud"
  | "rock" | "mountain-wool" | "coffee" | "sidr" | "night";
export type Mill = "japan" | "korea" | "england";
export type Season = "all" | "summer" | "winter" | "cotton" | "wool";
export type Material = "satin" | "poly" | "cotton" | "wool";

export interface Cloth {
  id: ClothId;
  colour: ClothColour;
  name: Localized;
  mill: Mill;
  season: Season;
  /** Add-on to the cut price, SAR. */
  addOn: number;
  available: boolean;
  /** For the 3D preview. */
  material: Material;
  dark: boolean;
  image: string;
  /** Close-up sheet in the cloth library. */
  sheet: { feel: Localized; weight: Localized; care: Localized; bestFor: CutId[] };
}
