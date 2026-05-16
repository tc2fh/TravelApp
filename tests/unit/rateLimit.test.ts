import { describe, expect, it, beforeEach } from "vitest";
import { ipFromHeaders, rateLimit } from "@/lib/rateLimit";

beforeEach(() => {
  delete process.env.RATE_LIMIT_DISABLED;
});

describe("rateLimit", () => {
  it("allows up to capacity then blocks", () => {
    const ip = "test-1";
    for (let i = 0; i < 3; i++) {
      const r = rateLimit(ip, 3, 60_000);
      expect(r.ok).toBe(true);
    }
    expect(rateLimit(ip, 3, 60_000).ok).toBe(false);
  });

  it("disabled flag bypasses everything", () => {
    process.env.RATE_LIMIT_DISABLED = "true";
    for (let i = 0; i < 100; i++) {
      expect(rateLimit("test-disabled", 1, 60_000).ok).toBe(true);
    }
  });
});

describe("ipFromHeaders", () => {
  it("prefers x-forwarded-for first entry", () => {
    const h = new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" });
    expect(ipFromHeaders(h)).toBe("1.2.3.4");
  });
  it("falls back to x-real-ip then 'unknown'", () => {
    const h = new Headers({ "x-real-ip": "9.9.9.9" });
    expect(ipFromHeaders(h)).toBe("9.9.9.9");
    expect(ipFromHeaders(new Headers())).toBe("unknown");
  });
});
