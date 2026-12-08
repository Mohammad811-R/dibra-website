"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClothId, CollarTradition, CutId } from "@/domain/catalog/types";
import { DEFAULT_DETAILS, detailsForTradition, type Details } from "@/domain/order/details";
import type { MeasureMethod, Relation } from "@/domain/order/measure";
import type { OrderState } from "@/domain/order/state";

export type Destination = "riyadh" | "saudi" | "gulf";

export interface OrderDraft {
  state: OrderState;
  forWhom: Relation;
  destination: Destination;
  wearOn: string;
  measureMethod: MeasureMethod;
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
  cut: "majlis",
  tradition: "saudi",
  details: DEFAULT_DETAILS,
  cloth: "pearl-royal",
};

interface OrderStore extends OrderDraft {
  set: (patch: Partial<OrderDraft>) => void;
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
      setTradition: (t) => set({ tradition: t, details: { ...detailsForTradition(t), monogram: get().details.monogram } }),
      setDetail: (key, value) => set({ details: { ...get().details, [key]: value } }),
      resetDetails: () => set({ details: { ...detailsForTradition(get().tradition), monogram: "" } }),
      reset: () => set(INITIAL_DRAFT),
    }),
    { name: "dibra-order", version: 1 },
  ),
);
