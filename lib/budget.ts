import type { TripInput } from "./schemas";

export interface BudgetRange {
  min: number;
  max: number;
}

export function budgetRange(budget: TripInput["budget"]): BudgetRange {
  const flex = budget.amount * (budget.flexibilityPct / 100);
  return { min: budget.amount - flex, max: budget.amount + flex };
}

export type BudgetStatus = "under" | "within" | "over";

export function budgetStatus(
  total: number,
  budget: TripInput["budget"],
): BudgetStatus {
  const { min, max } = budgetRange(budget);
  if (total < min) return "under";
  if (total > max) return "over";
  return "within";
}

// Per spec §11.2: heuristic for tight budgets, ~$30/day/traveler USD-equivalent.
// We don't do live FX, so this is only a rough sanity check using the user's
// chosen currency at face value.
export function isBudgetTight(input: TripInput): boolean {
  const perDayPerTraveler =
    input.budget.amount / (input.days * input.travelers.count);
  return perDayPerTraveler < 30;
}
