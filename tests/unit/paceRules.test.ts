import { describe, expect, it } from "vitest";
import { paceToTargets } from "@/lib/paceRules";

describe("paceToTargets", () => {
  it("relaxed: 2 activities, 3h gaps", () => {
    const t = paceToTargets("relaxed");
    expect(t.minActivities).toBe(2);
    expect(t.maxActivities).toBe(2);
    expect(t.gapMinutes).toBe(180);
  });

  it("moderate: 3–4 activities", () => {
    const t = paceToTargets("moderate");
    expect(t.minActivities).toBe(3);
    expect(t.maxActivities).toBe(4);
  });

  it("packed: 5+ activities, short gaps", () => {
    const t = paceToTargets("packed");
    expect(t.minActivities).toBeGreaterThanOrEqual(5);
    expect(t.gapMinutes).toBeLessThanOrEqual(45);
  });
});
