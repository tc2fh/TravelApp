import { describe, expect, it } from "vitest";
import { tripInputSchema, itinerarySchema } from "@/lib/schemas";

const validInput = {
  id: "11111111-1111-1111-1111-111111111111",
  createdAt: new Date().toISOString(),
  days: 5,
  destinations: [{ name: "Tokyo, Japan", arrivalDay: 1, nights: 5 }],
  budget: { amount: 2000, currency: "USD", flexibilityPct: 10 },
  travelers: { count: 1, ageBands: ["adult"] },
  pace: "moderate",
  dietary: [],
};

describe("tripInputSchema", () => {
  it("accepts a valid input", () => {
    expect(tripInputSchema.safeParse(validInput).success).toBe(true);
  });

  it("rejects nights > days", () => {
    const bad = { ...validInput, days: 3, destinations: [{ name: "A", arrivalDay: 1, nights: 5 }] };
    expect(tripInputSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects more destinations than days", () => {
    const bad = {
      ...validInput,
      days: 1,
      destinations: [
        { name: "A", arrivalDay: 1, nights: 1 },
        { name: "B", arrivalDay: 2, nights: 1 },
      ],
    };
    expect(tripInputSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects ageBands count mismatch", () => {
    const bad = {
      ...validInput,
      travelers: { count: 2, ageBands: ["adult"] },
    };
    expect(tripInputSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects out-of-range days", () => {
    expect(tripInputSchema.safeParse({ ...validInput, days: 25 }).success).toBe(false);
    expect(tripInputSchema.safeParse({ ...validInput, days: 0 }).success).toBe(false);
  });

  it("rejects flexibilityPct > 50", () => {
    const bad = { ...validInput, budget: { ...validInput.budget, flexibilityPct: 60 } };
    expect(tripInputSchema.safeParse(bad).success).toBe(false);
  });
});

describe("itinerarySchema", () => {
  it("rejects bad HH:MM times", () => {
    const itinerary = {
      tripId: "t1",
      generatedAt: new Date().toISOString(),
      totalEstimatedCost: { amount: 100, currency: "USD" },
      days: [
        {
          dayNumber: 1,
          destination: "Tokyo",
          summary: "Day 1",
          activities: [
            {
              id: "a1",
              startTime: "9am",
              endTime: "11:00",
              type: "sight",
              title: "x",
              description: "y",
              location: { name: "z" },
              estimatedCost: { amount: 0, currency: "USD" },
              ageAppropriate: ["adult"],
              bookingRequired: false,
            },
          ],
        },
      ],
      warnings: [],
    };
    expect(itinerarySchema.safeParse(itinerary).success).toBe(false);
  });
});
