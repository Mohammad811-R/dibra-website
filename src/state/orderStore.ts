"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClothId, CollarTradition, CutId } from "@/domain/catalog/types";
import { CUT_START, DEFAULT_DETAILS, startDetails, type Details } from "@/domain/order/details";
import type { MeasureMethod, Relation } from "@/domain/order/measure";
import type { BodyStats, ScanResult } from "@/domain/order/scan";
import type { OrderState } from "@/domain/order/state";

export type Destination = "riyadh" | "saudi" | "gulf";

export interface OrderDraft {
  state: OrderState;
  forWhom: Relation;
  destination: Destination;
  wearOn: string;
  measureMethod: MeasureMethod;
  /** Height, weight and age typed before the AI scan. */
  stats: BodyStats | null;
  /** The AI scan's body measures, once read. */
  scan: ScanResult | null;
  cut: CutId;
  tradition: CollarTradition;
  details: Details;
  cloth: ClothId;
}

export const INITIAL_DRAFT: OrderDraft = {
  state: "draft",
  forWhom: "self",
  destination: "riyadh",
  wearOn: "",
  measureMethod: "scan",
  stats: null,
  scan: null,
  cut: "majlis",
  tradition: "saudi",
  details: DEFAULT_DETAILS,
  cloth: "pearl-royal",
};

export interface BagItem {
  id: string;
  forWhom: Relation;
  cut: CutId;
  tradition: CollarTradition;
  details: Details;
  cloth: ClothId;
  qty: number;
  unitPrice: number;
  /** The AI scan this thobe is cut from, when there is one. */
  scan?: ScanResult | null;
}

export interface PlacedOrder {
  no: string;
  state: OrderState;
  items: BagItem[];
  total: number;
  placedAt: string;
}

interface OrderStore extends OrderDraft {
  bag: BagItem[];
  orders: PlacedOrder[];
  addToBag: (unitPrice: number) => void;
  setQty: (id: string, qty: number) => void;
  removeFromBag: (id: string) => void;
  editFromBag: (id: string) => void;
  placeOrder: (total: number) => PlacedOrder;
  set: (patch: Partial<OrderDraft>) => void;
  /** Pick a model: it starts from its own collar, cuff, pocket and cloth. */
  setCut: (cut: CutId) => void;
  setTradition: (t: CollarTradition) => void;
  setDetail: <K extends keyof Details>(key: K, value: Details[K]) => void;
  resetDetails: () => void;
  reset: () => void;
}

export const useOrder = create<OrderStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_DRAFT,
      set: (patch) => set(patch),
      setCut: (cut) => set({ cut, details: startDetails(cut, get().tradition, get().details.monogram), cloth: CUT_START[cut].cloth ?? get().cloth }),
      setTradition: (t) => set({ tradition: t, details: startDetails(get().cut, t, get().details.monogram) }),
      setDetail: (key, value) => set({ details: { ...get().details, [key]: value } }),
      resetDetails: () => set({ details: startDetails(get().cut, get().tradition) }),
      reset: () => set(INITIAL_DRAFT),
      bag: [],
      orders: [],
      addToBag: (unitPrice) => {
        const d = get();
        const item: BagItem = {
          id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
          forWhom: d.forWhom, cut: d.cut, tradition: d.tradition, details: d.details, cloth: d.cloth, qty: 1, unitPrice, scan: d.scan,
        };
        set({ bag: [...d.bag, item], state: "in_bag" });
      },
      setQty: (id, qty) => set({ bag: get().bag.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(20, qty)) } : i)) }),
      removeFromBag: (id) => set({ bag: get().bag.filter((i) => i.id !== id) }),
      editFromBag: (id) => {
        const i = get().bag.find((x) => x.id === id);
        if (!i) return;
        set({ forWhom: i.forWhom, cut: i.cut, tradition: i.tradition, details: i.details, cloth: i.cloth, bag: get().bag.filter((x) => x.id !== id) });
      },
      placeOrder: (total) => {
        const d = get();
        const no = String(218 + d.orders.length).padStart(4, "0");
        const order: PlacedOrder = { no, state: "making", items: d.bag, total, placedAt: new Date().toISOString() };
        set({ orders: [order, ...d.orders], bag: [], ...INITIAL_DRAFT });
        return order;
      },
    }),
    {
      name: "dibra-order",
      version: 2,
      skipHydration: true,
      // v1 had no bag or orders: keep the draft, start them empty.
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Partial<OrderStore>;
        if (version < 2) return { ...p, bag: [], orders: [] } as OrderStore;
        return p as OrderStore;
      },
    },
  ),
);
