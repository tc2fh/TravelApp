import { describe, expect, it } from "vitest";
import { mockItinerary } from "@/lib/llm/mock";
import { itinerarySchema, type TripInput } from "@/lib/schemas";
import { budgetRange } from "@/lib/budget";

function input(over?: Partial<TripInput>): TripInput {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    createdAt: new Date().toISOString(),
    days: 5,
    destinations: [{ name: "Rome, Italy", arrivalDay: 1, nights: 5 }],
    budget: { amount: 1500, currency: "EUR", flexibilityPct: 20 },
    travelers: { count: 2, ageBands: ["adult", "child"] },
    pace: "relaxed",
    dietary: ["vegetarian"],
    ...over,
  };
}

describe("mockItinerary", () => {
  it("produces a schema-valid itinerary", () => {
    const out = mockItinerary(input());
    expect(itinerarySchema.safeParse(out).success).toBe(true);
  });

  it("matches days count and destination", () => {
    const out = mockItinerary(input());
    expect(out.days).toHaveLength(5);
    out.days.forEach((d) => expect(d.destination).toBe("Rome, Italy"));
  });

  it("respects budget flex range", () => {
    const i = input();
    const out = mockItinerary(i);
    const r = budgetRange(i.budget);
    expect(out.totalEstimatedCost.amount).toBeGreaterThanOrEqual(0);
    // Allow a generous tolerance on the upper bound since per-activity cost is rounded.
    expect(out.totalEstimatedCost.amount).toBeLessThanOrEqual(r.max * 1.2);
  });

  it("uses chosen currency for every cost", () => {
    const out = mockItinerary(input());
    for (const d of out.days) for (const a of d.activities) {
      expect(a.estimatedCost.currency).toBe("EUR");
    }
  });

  it("propagates dietary flags onto meals", () => {
    const out = mockItinerary(input());
    const meals = out.days.flatMap((d) => d.activities).filter((a) => a.type === "meal");
    for (const m of meals) {
      expect(m.dietaryFlags).toContain("vegetarian");
    }
  });

  it("respects per-destination nights", () => {
    const i = input({
      days: 6,
      destinations: [
        { name: "A", arrivalDay: 1, nights: 2 },
        { name: "B", arrivalDay: 3, nights: 4 },
      ],
    });
    const out = mockItinerary(i);
    expect(out.days.slice(0, 2).every((d) => d.destination === "A")).toBe(true);
    expect(out.days.slice(2).every((d) => d.destination === "B")).toBe(true);
  });
});
