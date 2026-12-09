import { describe, expect, it } from "vitest";
import { DEFAULT_DETAILS } from "./details";
import { SPIN_COLLARS, SPIN_CUFFS, SPIN_POCKETS, spinSetFor } from "./spinSet";

describe("spinSetFor", () => {
  it("names the set from collar, cuff and pocket", () => {
    expect(spinSetFor(DEFAULT_DETAILS)).toBe("round-plain-square");
    expect(spinSetFor({ ...DEFAULT_DETAILS, collar: "qatari", cuff: "cufflink", pocket: "pointed" })).toBe("qatari-cufflink-pointed");
  });
  it("treats every round collar as round and a hidden pocket as none", () => {
    expect(spinSetFor({ ...DEFAULT_DETAILS, collar: "round4", pocket: "hidden" })).toBe("round-plain-none");
  });
  it("always lands on one of the 45 shipped sets", () => {
    const all = SPIN_COLLARS.flatMap((c) => SPIN_CUFFS.flatMap((u) => SPIN_POCKETS.map((p) => `${c}-${u}-${p}`)));
    expect(all).toHaveLength(45);
    expect(all).toContain(spinSetFor({ ...DEFAULT_DETAILS, collar: "none", cuff: "double", pocket: "hidden" }));
  });
});
