import { NextResponse, type NextRequest } from "next/server";
import { generateItinerary } from "@/lib/llm/anthropic";
import { enrichItinerary } from "@/lib/places/client";
import { tripInputSchema } from "@/lib/schemas";
import { ipFromHeaders, rateLimit } from "@/lib/rateLimit";
import { log } from "@/lib/log";
import { isBudgetTight } from "@/lib/budget";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const ip = ipFromHeaders(req.headers);
  const rl = rateLimit(ip, 10, 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "rate_limited", message: "Try again later." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "validation_failed", details: [{ message: "Invalid JSON" }] },
      { status: 400 },
    );
  }

  const parsed = tripInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const raw = await generateItinerary(parsed.data, req.signal);
    const enriched = await enrichItinerary(raw);

    if (isBudgetTight(parsed.data)) {
      enriched.warnings.unshift(
        "Budget is tight (under ~$30/day/traveler). Expect limited options.",
      );
    }
    log.info("itinerary generated", {
      tripId: parsed.data.id,
      days: parsed.data.days,
    });
    return NextResponse.json(enriched, { status: 200 });
  } catch (err) {
    log.error("itinerary generation failed", { err: String(err) });
    return NextResponse.json(
      { error: "llm_failed", message: String(err) },
      { status: 502 },
    );
  }
}
