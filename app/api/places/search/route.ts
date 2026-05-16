import { NextResponse, type NextRequest } from "next/server";
import { placesSearch } from "@/lib/places/client";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q");
  const type = url.searchParams.get("type") ?? undefined;
  if (!q || q.trim().length < 1) {
    return NextResponse.json({ error: "q required" }, { status: 400 });
  }
  const results = await placesSearch(q, type ?? undefined);
  return NextResponse.json(results, { status: 200 });
}
