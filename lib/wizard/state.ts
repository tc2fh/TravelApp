// URL-encoded wizard state. Step number lives in `?step=`; data lives in
// `?data=` as base64url-JSON of a `TripDraft`.

import { tripDraftSchema, type TripDraft } from "../schemas";

export const TOTAL_STEPS = 6;

function toBase64Url(s: string): string {
  const b64 =
    typeof window === "undefined"
      ? Buffer.from(s, "utf8").toString("base64")
      : btoa(unescape(encodeURIComponent(s)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
  if (typeof window === "undefined") return Buffer.from(padded, "base64").toString("utf8");
  return decodeURIComponent(escape(atob(padded)));
}

export function encodeDraft(draft: TripDraft): string {
  return toBase64Url(JSON.stringify(draft));
}

export function decodeDraft(token: string | null | undefined): TripDraft {
  if (!token) return {};
  try {
    const parsed = tripDraftSchema.safeParse(JSON.parse(fromBase64Url(token)));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

export function clampStep(step: number): number {
  if (Number.isNaN(step)) return 1;
  return Math.min(TOTAL_STEPS, Math.max(1, Math.floor(step)));
}
