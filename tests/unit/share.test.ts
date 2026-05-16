import { describe, expect, it } from "vitest";
import { decodeShare, encodeShare } from "@/lib/storage/share";

const sample = {
  tripInput: {
    id: "11111111-1111-1111-1111-111111111111",
    createdAt: "2026-05-15T00:00:00.000Z",
    days: 1,
    destinations: [{ name: "Tokyo, Japan", arrivalDay: 1, nights: 1 }],
    budget: { amount: 500, currency: "USD", flexibilityPct: 10 },
    travelers: { count: 1, ageBands: ["adult" as const] },
    pace: "moderate" as const,
    dietary: [],
  },
  itinerary: {
    tripId: "11111111-1111-1111-1111-111111111111",
    generatedAt: "2026-05-15T00:00:00.000Z",
    totalEstimatedCost: { amount: 50, currency: "USD" },
    days: [
      {
        dayNumber: 1,
        destination: "Tokyo",
        summary: "Day 1",
        activities: [],
      },
    ],
    warnings: [],
  },
};

describe("share encode/decode", () => {
  it("round-trips a payload", async () => {
    const token = await encodeShare(sample);
    const back = await decodeShare(token);
    expect(back).toEqual(sample);
  });
});
