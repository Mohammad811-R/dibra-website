import type { ClothSwatch, Cut, CutId } from "@/domain/catalog/types";

/** Read-only catalogue of cuts. Swap the mock adapter for a real backend later. */
export interface ModelsRepo {
  list(): Promise<Cut[]>;
  get(id: CutId): Promise<Cut | undefined>;
}

export interface FabricsRepo {
  swatches(): Promise<ClothSwatch[]>;
}
