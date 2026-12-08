/** Order state machine: forward only, except going back inside the configurator before payment. */
export const ORDER_STATES = [
  "draft", "measured", "cut_chosen", "detailed", "cloth_chosen",
  "in_bag", "paid", "received", "making", "final_check", "delivered",
] as const;
export type OrderState = (typeof ORDER_STATES)[number];

const CONFIGURATOR: OrderState[] = ["draft", "measured", "cut_chosen", "detailed", "cloth_chosen", "in_bag"];

export function canMove(from: OrderState, to: OrderState): boolean {
  const a = ORDER_STATES.indexOf(from);
  const b = ORDER_STATES.indexOf(to);
  if (b === a + 1) return true;
  // Back-navigation is allowed only inside the configurator, before payment.
  return b < a && CONFIGURATOR.includes(from) && CONFIGURATOR.includes(to);
}

export function move(from: OrderState, to: OrderState): OrderState {
  if (!canMove(from, to)) throw new Error(`Order cannot move from ${from} to ${to}`);
  return to;
}

/** A state is reached when the order is at it or past it. */
export function hasReached(current: OrderState, target: OrderState): boolean {
  return ORDER_STATES.indexOf(current) >= ORDER_STATES.indexOf(target);
}
