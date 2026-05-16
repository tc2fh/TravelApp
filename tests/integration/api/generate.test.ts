/**
 * Integration: /api/itinerary/generate against the mock LLM (no ANTHROPIC_API_KEY).
 */
import { describe, expect, it, beforeEach } from "vitest";
import { POST } from "@/app/api/itinerary/generate/route";
import type { TripInput } from "@/lib/schemas";

beforeEach(() => {
  delete process.env.ANTHROPIC_API_KEY;
  process.env.RATE_LIMIT_DISABLED = "true";
});

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/itinerary/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }) as unknown as Parameters<typeof POST>[0];
}

const valid: TripInput = {
  id: "11111111-1111-1111-1111-111111111111",
  createdAt: new Date().toISOString(),
  days: 3,
  destinations: [{ name: "Tokyo, Japan", arrivalDay: 1, nights: 3 }],
  budget: { amount: 1500, currency: "USD", flexibilityPct: 10 },
  travelers: { count: 1, ageBands: ["adult"] },
  pace: "moderate",
  dietary: [],
};

describe("POST /api/itinerary/generate", () => {
  it("400 on invalid body", async () => {
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(400);
  });

  it("200 on valid body and returns an itinerary", async () => {
    const res = await POST(makeRequest(valid));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.tripId).toBe(valid.id);
    expect(json.days.length).toBe(valid.days);
    expect(json.totalEstimatedCost.currency).toBe("USD");
  });

  it("warns when budget is tight", async () => {
    const tight = { ...valid, budget: { ...valid.budget, amount: 50 } };
    const res = await POST(makeRequest(tight));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.warnings.some((w: string) => /tight/i.test(w))).toBe(true);
  });
});
