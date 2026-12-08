import { describe, expect, it } from "vitest";
import { parseNumber, statsValid, toBodygramStats, toCm } from "./scan";

describe("AI scan stats", () => {
  it("accepts a man's height, weight and age", () => {
    expect(statsValid({ heightCm: 176, weightKg: 78, age: 34 })).toBe(true);
  });

  it("refuses a missing or impossible number", () => {
    expect(statsValid({ heightCm: 176, weightKg: 78 })).toBe(false);
    expect(statsValid({ heightCm: 17.6, weightKg: 78, age: 34 })).toBe(false);
    expect(statsValid({ heightCm: 176, weightKg: 78, age: 120 })).toBe(false);
    expect(statsValid({ heightCm: NaN, weightKg: 78, age: 34 })).toBe(false);
  });

  it("reads Arabic-Indic digits and the Arabic decimal mark", () => {
    expect(parseNumber("١٧٦")).toBe(176);
    expect(parseNumber("٧٢٫٥")).toBe(72.5);
    expect(parseNumber(" 72,5 ")).toBe(72.5);
    expect(parseNumber("")).toBeNaN();
    expect(parseNumber("1e3")).toBeNaN();
  });

  it("sends Bodygram millimetres and grams", () => {
    expect(toBodygramStats({ heightCm: 176, weightKg: 72.5, age: 34 })).toEqual({ age: 34, gender: "male", height: 1760, weight: 72500 });
  });
});

describe("AI scan measures", () => {
  it("keeps the thobe's measures in centimetres, to the nearest half", () => {
    const cm = toCm([
      { name: "bustGirth", unit: "mm", value: 987 },
      { name: "neckGirth", unit: "mm", value: 392 },
      { name: "calfGirthR", unit: "mm", value: 380 },
      { name: "waistGirth", unit: "cm", value: 86.1 },
      { name: "hipGirth", unit: "inch", value: 40 },
    ]);
    expect(cm).toEqual({ bustGirth: 98.5, neckGirth: 39, waistGirth: 86 });
  });

  it("returns nothing for a failed scan", () => {
    expect(toCm(null)).toEqual({});
  });
});
