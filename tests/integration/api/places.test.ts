import { describe, expect, it, beforeEach } from "vitest";
import { GET } from "@/app/api/places/search/route";

beforeEach(() => {
  delete process.env.GOOGLE_MAPS_API_KEY;
});

function makeRequest(url: string) {
  return new Request(url) as unknown as Parameters<typeof GET>[0];
}

describe("GET /api/places/search", () => {
  it("400 without q", async () => {
    const res = await GET(makeRequest("http://localhost/api/places/search"));
    expect(res.status).toBe(400);
  });
  it("returns mock results for known city", async () => {
    const res = await GET(makeRequest("http://localhost/api/places/search?q=Rome&type=city"));
    expect(res.status).toBe(200);
    const json = (await res.json()) as Array<{ name: string }>;
    expect(json.length).toBeGreaterThan(0);
    expect(json[0].name).toMatch(/Rome/);
  });
});
