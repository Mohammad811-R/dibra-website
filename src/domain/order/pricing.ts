import type { Details } from "./details";
import { MONOGRAM_PRICE } from "./details";

export interface PriceInput {
  cutBase: number;
  clothAddOn: number;
  details: Pick<Details, "monogram">;
}

export interface PriceLine {
  key: "cut" | "cloth" | "monogram";
  amount: number;
}

/** Price = cut base + cloth add-on + detail add-ons. Whole riyals. */
export function priceLines({ cutBase, clothAddOn, details }: PriceInput): PriceLine[] {
  const lines: PriceLine[] = [{ key: "cut", amount: cutBase }];
  if (clothAddOn > 0) lines.push({ key: "cloth", amount: clothAddOn });
  if (details.monogram.trim().length > 0) lines.push({ key: "monogram", amount: MONOGRAM_PRICE });
  return lines;
}

export function totalPrice(input: PriceInput): number {
  return priceLines(input).reduce((sum, l) => sum + l.amount, 0);
}

/** Boys' thobes ("junior", ordered for a son) cost 30% less than the cut's price, rounded to the nearest 5 riyals.
 *  Cloth add-ons and the name in the collar stay the same. Market check, 8 Dec 2026: ready boys' thobes sell for
 *  about SAR 150 to 250 in Saudi Arabia, so a tailored junior thobe from SAR 315 sits well above them and below the men's cut. */
export const JUNIOR_RATE = 0.7;

export function cutPrice(base: number, forWhom: string): number {
  return forWhom === "son" ? Math.round((base * JUNIOR_RATE) / 5) * 5 : base;
}
