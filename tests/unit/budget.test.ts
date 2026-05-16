import { describe, expect, it } from "vitest";
import { budgetRange, budgetStatus, isBudgetTight } from "@/lib/budget";

describe("budgetRange", () => {
  it("computes +/- range from flex pct", () => {
    expect(budgetRange({ amount: 1000, currency: "USD", flexibilityPct: 10 })).toEqual({
      min: 900,
      max: 1100,
    });
  });
  it("0 flex returns same bounds", () => {
    expect(budgetRange({ amount: 500, currency: "USD", flexibilityPct: 0 })).toEqual({
      min: 500,
      max: 500,
    });
  });
});

describe("budgetStatus", () => {
  const b = { amount: 1000, currency: "USD", flexibilityPct: 10 };
  it("under", () => expect(budgetStatus(800, b)).toBe("under"));
  it("within", () => {
    expect(budgetStatus(950, b)).toBe("within");
    expect(budgetStatus(1100, b)).toBe("within");
  });
  it("over", () => expect(budgetStatus(1101, b)).toBe("over"));
});

describe("isBudgetTight", () => {
  const baseInput = {
    id: "11111111-1111-1111-1111-111111111111",
    createdAt: new Date().toISOString(),
    days: 5,
    destinations: [{ name: "X", arrivalDay: 1, nights: 5 }],
    budget: { amount: 100, currency: "USD", flexibilityPct: 10 },
    travelers: { count: 1 as const, ageBands: ["adult" as const] },
    pace: "moderate" as const,
    dietary: [],
  };
  it("flags very low per-day budget", () => {
    expect(isBudgetTight(baseInput)).toBe(true);
  });
  it("clears generous budget", () => {
    expect(isBudgetTight({ ...baseInput, budget: { ...baseInput.budget, amount: 1000 } })).toBe(false);
  });
});
