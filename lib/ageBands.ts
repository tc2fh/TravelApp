import type { AgeBand } from "./schemas";

const ORDER: AgeBand[] = ["child", "teen", "young_adult", "adult", "senior"];

const RESTRICTIVENESS: Record<AgeBand, number> = {
  child: 0,
  senior: 1,
  teen: 2,
  young_adult: 3,
  adult: 4,
};

// Of a set of present travelers, return the band whose presence imposes the
// strongest constraint on activity selection (children first).
export function mostRestrictive(bands: AgeBand[]): AgeBand {
  if (bands.length === 0) return "adult";
  return [...bands].sort(
    (a, b) => RESTRICTIVENESS[a] - RESTRICTIVENESS[b],
  )[0];
}

// True iff every traveler band is included in `activityBands`.
export function bandFits(
  activityBands: AgeBand[],
  travelerBands: AgeBand[],
): boolean {
  return travelerBands.every((b) => activityBands.includes(b));
}

export function bandLabel(band: AgeBand): string {
  switch (band) {
    case "child":
      return "Child (<13)";
    case "teen":
      return "Teen (13–17)";
    case "young_adult":
      return "Young adult (18–25)";
    case "adult":
      return "Adult (26–64)";
    case "senior":
      return "Senior (65+)";
  }
}

export const ageBandsInOrder = ORDER;
