/** The one place that picks adapters. Swap a mock for a real backend here. */
export { mockModelsRepo as modelsRepo, mockFabricsRepo as fabricsRepo } from "./mock/catalog";
