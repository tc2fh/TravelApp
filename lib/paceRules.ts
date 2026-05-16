import type { Pace } from "./schemas";

export interface PaceTargets {
  minActivities: number;
  maxActivities: number;
  gapMinutes: number;
  description: string;
}

const RULES: Record<Pace, PaceTargets> = {
  relaxed: {
    minActivities: 2,
    maxActivities: 2,
    gapMinutes: 180,
    description: "2 activities per day with about 3 hours between them.",
  },
  moderate: {
    minActivities: 3,
    maxActivities: 4,
    gapMinutes: 90,
    description: "3–4 activities per day with about 1.5 hours between them.",
  },
  packed: {
    minActivities: 5,
    maxActivities: 7,
    gapMinutes: 35,
    description: "5+ activities per day with 30–45 minute gaps.",
  },
};

export function paceToTargets(pace: Pace): PaceTargets {
  return RULES[pace];
}
