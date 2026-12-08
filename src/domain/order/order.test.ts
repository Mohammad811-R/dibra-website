import { describe, expect, it } from "vitest";
import { priceLines, totalPrice } from "./pricing";
import { canMove, move } from "./state";
import { detailsForTradition, DEFAULT_DETAILS, summaryKeys } from "./details";
import { needsRenewal } from "./measure";

describe("pricing", () => {
  it("is the cut base with the included cloth", () => {
    expect(totalPrice({ cutBase: 480, clothAddOn: 0, details: { monogram: "" } })).toBe(480);
  });
  it("adds the cloth add-on", () => {
    expect(totalPrice({ cutBase: 480, clothAddOn: 220, details: { monogram: "" } })).toBe(700);
  });
  it("adds SAR 25 for a name inside the collar, not for blank space", () => {
    expect(totalPrice({ cutBase: 450, clothAddOn: 90, details: { monogram: "عبدالعزيز" } })).toBe(565);
    expect(totalPrice({ cutBase: 450, clothAddOn: 0, details: { monogram: "   " } })).toBe(450);
  });
  it("lists only the lines that cost something", () => {
    expect(priceLines({ cutBase: 520, clothAddOn: 0, details: { monogram: "" } }).map((l) => l.key)).toEqual(["cut"]);
  });
});

describe("order state machine", () => {
  it("moves forward one step at a time", () => {
    expect(move("draft", "measured")).toBe("measured");
    expect(canMove("draft", "cut_chosen")).toBe(false);
  });
  it("allows going back inside the configurator", () => {
    expect(canMove("cloth_chosen", "cut_chosen")).toBe(true);
  });
  it("never goes back after payment", () => {
    expect(canMove("paid", "in_bag")).toBe(false);
    expect(canMove("making", "received")).toBe(false);
    expect(() => move("delivered", "making")).toThrow();
  });
});

describe("details", () => {
  it("starts each collar tradition from its own collar", () => {
    expect(detailsForTradition("saudi").collar).toBe("round35");
    expect(detailsForTradition("qatari")).toMatchObject({ collar: "qatari", cuff: "cufflink" });
    expect(detailsForTradition("emirati").collar).toBe("none");
    expect(detailsForTradition("kuwaiti").collar).toBe("band");
  });
  it("summarises round collars as one", () => {
    expect(summaryKeys(DEFAULT_DETAILS)).toEqual({ collar: "round", front: "hiddenButtons", cuff: "plain" });
  });
});

describe("measure renewal", () => {
  const now = new Date("2026-12-08");
  it("asks for a boy's measure older than six months", () => {
    expect(needsRenewal({ personId: "faisal", method: "tailor", takenAt: "2026-03-01", status: "approved" }, "son", now)).toBe(true);
    expect(needsRenewal({ personId: "faisal", method: "tailor", takenAt: "2026-10-01", status: "approved" }, "son", now)).toBe(false);
  });
  it("never nags a grown man", () => {
    expect(needsRenewal({ personId: "salman", method: "tailor", takenAt: "2024-01-01", status: "approved" }, "father", now)).toBe(false);
  });
});

import { cutPrice } from "./pricing";
describe("junior pricing", () => {
  it("takes 30% off the cut for a son, rounded to 5", () => {
    expect(cutPrice(520, "son")).toBe(365);
    expect(cutPrice(450, "son")).toBe(315);
    expect(cutPrice(690, "son")).toBe(485);
  });
  it("keeps the full price for anyone else", () => {
    expect(cutPrice(520, "self")).toBe(520);
    expect(cutPrice(520, "father")).toBe(520);
  });
});
