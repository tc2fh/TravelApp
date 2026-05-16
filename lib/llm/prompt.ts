import { paceToTargets } from "../paceRules";
import { mostRestrictive, bandLabel } from "../ageBands";
import { budgetRange } from "../budget";
import type { TripInput } from "../schemas";

export function buildSystemPrompt(input: TripInput): string {
  const targets = paceToTargets(input.pace);
  const restrictive = mostRestrictive(input.travelers.ageBands);
  const range = budgetRange(input.budget);

  const dietaryBlock =
    input.dietary.length === 0
      ? "No dietary restrictions specified."
      : `Travelers have these dietary restrictions: ${input.dietary.join(
          ", ",
        )}. Every meal you suggest must be safe for ALL listed restrictions. Never suggest a venue that conflicts with any of them.`;

  const childPresent = input.travelers.ageBands.includes("child");

  return [
    "You are an expert travel-itinerary planner. Generate a complete, realistic, day-by-day itinerary as structured JSON via the provided tool.",
    "",
    "## Hard constraints (you MUST satisfy all):",
    `- Total trip length: exactly ${input.days} days, numbered 1..${input.days}.`,
    `- Destinations and order: ${input.destinations
      .map((d, i) => `${i + 1}) ${d.name} for ${d.nights} night(s)`)
      .join("; ")}. Honor this order and the per-destination night counts.`,
    `- Budget: total estimated cost across all activities should be ${input.budget.amount} ${input.budget.currency}, and MUST stay between ${Math.round(range.min)} and ${Math.round(range.max)} ${input.budget.currency}.`,
    `- Pace: aim for ${targets.minActivities}–${targets.maxActivities} activities per day (${targets.description}).`,
    `- Age bands present: ${input.travelers.ageBands.map(bandLabel).join(", ")}. Choose activities suitable for the most restrictive band: ${bandLabel(restrictive)}. Set 'ageAppropriate' on each activity to the bands it suits.`,
    childPresent
      ? "- A child is present. Assume responsible adult supervision; do not include adult-only venues (bars, clubs, casinos, mature content)."
      : "",
    `- ${dietaryBlock}`,
    "- Include realistic transit blocks (type: 'transport') between activities that are far apart or in different cities.",
    "- Times must be HH:MM 24-hour. End time must be after start time. Activities within a day must not overlap.",
    "- For each meal, set 'dietaryFlags' to the restrictions the venue accommodates.",
    `- Currency for every cost MUST be ${input.budget.currency}.`,
    input.startDate
      ? `- Trip starts on ${input.startDate}. Set each day's 'date' to that ISO date offset by (dayNumber - 1) days.`
      : "- No start date provided; omit the 'date' field on each day.",
    "- The 'tripId' field MUST equal: " + input.id,
    "- 'generatedAt' MUST be the current ISO-8601 timestamp.",
    "- 'warnings' is an array; add a string for any constraint you had difficulty satisfying. Use [] if none.",
    input.notes ? `- Additional user notes: ${input.notes}` : "",
    "",
    "Return your answer ONLY by calling the emit_itinerary tool with valid JSON.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildRetryPrompt(prevIssue: string): string {
  return `Your previous response failed validation because: ${prevIssue}\nRegenerate the itinerary, fixing this issue. Use the emit_itinerary tool again.`;
}
