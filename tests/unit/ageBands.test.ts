import { describe, expect, it } from "vitest";
import { bandFits, mostRestrictive } from "@/lib/ageBands";

describe("mostRestrictive", () => {
  it("child wins over adult", () => {
    expect(mostRestrictive(["adult", "child"])).toBe("child");
  });
  it("senior wins over young_adult", () => {
    expect(mostRestrictive(["young_adult", "senior"])).toBe("senior");
  });
  it("empty defaults to adult", () => {
    expect(mostRestrictive([])).toBe("adult");
  });
});

describe("bandFits", () => {
  it("true when activity supports all traveler bands", () => {
    expect(bandFits(["adult", "child", "teen"], ["adult", "child"])).toBe(true);
  });
  it("false when activity misses a band", () => {
    expect(bandFits(["adult"], ["adult", "child"])).toBe(false);
  });
});
