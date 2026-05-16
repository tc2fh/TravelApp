import { v4 as uuid } from "uuid";
import { mostRestrictive } from "../ageBands";
import { paceToTargets } from "../paceRules";
import type { Activity, Itinerary, ItineraryDay, TripInput } from "../schemas";

// Deterministic mock generator for dev/CI without an Anthropic key.
// Produces a structurally valid Itinerary that respects the spec's hard
// constraints (days, destinations, budget, pace, age bands, dietary flags).
export function mockItinerary(input: TripInput): Itinerary {
  const targets = paceToTargets(input.pace);
  const restrictive = mostRestrictive(input.travelers.ageBands);

  const days: ItineraryDay[] = [];
  // Build a day -> destination map respecting destinations[].arrivalDay/nights.
  const dayDest: string[] = [];
  let cursor = 1;
  for (const d of input.destinations) {
    for (let n = 0; n < d.nights; n++) {
      dayDest[cursor - 1] = d.name;
      cursor++;
    }
  }
  while (dayDest.length < input.days) {
    dayDest.push(input.destinations[input.destinations.length - 1].name);
  }

  // Spread budget evenly across activities. We aim for `targets.minActivities`
  // per day by default to keep totals predictable.
  const perDay = targets.minActivities;
  const totalActivities = perDay * input.days;
  const perActivityCost = Math.max(
    5,
    Math.round(input.budget.amount / totalActivities),
  );

  const start = input.startDate ? new Date(input.startDate) : null;

  for (let i = 0; i < input.days; i++) {
    const dayNumber = i + 1;
    const destination = dayDest[i];
    const date = start
      ? new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10)
      : undefined;

    const activities: Activity[] = [];
    for (let a = 0; a < perDay; a++) {
      const isMeal = a === 1; // mid-day meal
      const startHour = 9 + a * 3;
      const endHour = startHour + 2;
      activities.push({
        id: uuid(),
        startTime: `${String(startHour).padStart(2, "0")}:00`,
        endTime: `${String(endHour).padStart(2, "0")}:00`,
        type: isMeal ? "meal" : "sight",
        title: isMeal
          ? `Lunch in ${destination}`
          : `Explore ${destination} (highlight ${a + 1})`,
        description: isMeal
          ? `Sample local cuisine at a venue accommodating ${input.dietary.length ? input.dietary.join(", ") : "all diets"}.`
          : `A curated visit to a notable site in ${destination}, paced for a ${input.pace} schedule.`,
        location: { name: destination },
        estimatedCost: {
          amount: perActivityCost,
          currency: input.budget.currency,
        },
        ageAppropriate: [restrictive],
        dietaryFlags: isMeal ? input.dietary : undefined,
        bookingRequired: false,
      });
    }

    days.push({
      dayNumber,
      date,
      destination,
      summary: `Day ${dayNumber} in ${destination} — a ${input.pace}-paced day.`,
      activities,
    });
  }

  const totalCost = days
    .flatMap((d) => d.activities)
    .reduce((acc, a) => acc + a.estimatedCost.amount, 0);

  return {
    tripId: input.id,
    generatedAt: new Date().toISOString(),
    totalEstimatedCost: { amount: totalCost, currency: input.budget.currency },
    days,
    warnings: ["Generated with mock data — set ANTHROPIC_API_KEY for real itineraries."],
  };
}

export function mockReplaceActivity(
  input: TripInput,
  original: Activity,
): Activity {
  return {
    ...original,
    id: uuid(),
    title: `${original.title} (alternative)`,
    description: `Mock alternative for ${original.title}.`,
  };
}

export function mockRegenerateDay(
  input: TripInput,
  dayNumber: number,
): ItineraryDay {
  const stub = mockItinerary(input).days[dayNumber - 1];
  return { ...stub, summary: `${stub.summary} (regenerated)` };
}
