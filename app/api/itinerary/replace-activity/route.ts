import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { replaceActivity } from "@/lib/llm/anthropic";
import { itinerarySchema, tripInputSchema } from "@/lib/schemas";
import { ipFromHeaders, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  tripInput: tripInputSchema,
  currentItinerary: itinerarySchema,
  dayNumber: z.number().int().min(1),
  activityId: z.string(),
  instruction: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = ipFromHeaders(req.headers);
  const rl = rateLimit(ip, 60, 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "validation_failed" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_failed", details: parsed.error.issues },
      { status: 400 },
    );
  }
  try {
    const activity = await replaceActivity(
      parsed.data.tripInput,
      parsed.data.currentItinerary,
      parsed.data.dayNumber,
      parsed.data.activityId,
      parsed.data.instruction,
      req.signal,
    );
    return NextResponse.json(activity, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "llm_failed", message: String(err) },
      { status: 502 },
    );
  }
}
