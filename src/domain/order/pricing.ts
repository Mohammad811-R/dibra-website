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
