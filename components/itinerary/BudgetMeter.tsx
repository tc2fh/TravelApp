import { Badge } from "@/components/ui/badge";
import { budgetRange, budgetStatus } from "@/lib/budget";
import { t } from "@/lib/i18n";
import type { TripInput } from "@/lib/schemas";
import { formatCurrency } from "@/lib/utils";

export function BudgetMeter({
  total,
  budget,
}: {
  total: number;
  budget: TripInput["budget"];
}) {
  const status = budgetStatus(total, budget);
  const range = budgetRange(budget);
  const variant =
    status === "over" ? "destructive" : status === "within" ? "warning" : "success";
  const label =
    status === "over"
      ? t("trip.budgetOver")
      : status === "within"
        ? t("trip.budgetWithin")
        : t("trip.budgetUnder");

  // Pin the bar at 100% of budget; anything over fills the over-budget zone.
  const pct = Math.min(100, (total / Math.max(range.max, 1)) * 100);

  return (
    <div className="space-y-1.5" aria-label="Budget status">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span>
          <strong>{formatCurrency(total, budget.currency)}</strong>{" "}
          <span className="text-muted-foreground">
            of {formatCurrency(budget.amount, budget.currency)}
          </span>
        </span>
        <Badge variant={variant}>{label}</Badge>
      </div>
      <div className="h-2 w-full rounded-full bg-secondary">
        <div
          className={
            status === "over"
              ? "h-full rounded-full bg-destructive"
              : status === "within"
                ? "h-full rounded-full bg-warning"
                : "h-full rounded-full bg-success"
          }
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Flex range {formatCurrency(range.min, budget.currency)} –{" "}
        {formatCurrency(range.max, budget.currency)}
      </p>
    </div>
  );
}
