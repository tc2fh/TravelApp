import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { placesSearch } from "@/lib/places/client";

beforeEach(() => {
  delete process.env.GOOGLE_MAPS_API_KEY;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("placesSearch (mock fallback)", () => {
  it("returns mock results when no API key", async () => {
    const results = await placesSearch("Tokyo", "city");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toMatch(/Tokyo/i);
  });

  it("caches by key", async () => {
    const a = await placesSearch("Paris", "city");
    const b = await placesSearch("Paris", "city");
    expect(a).toBe(b); // same reference due to cache
  });
});
