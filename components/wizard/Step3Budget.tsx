"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TripDraft } from "@/lib/schemas";
import { budgetRange } from "@/lib/budget";
import { formatCurrency } from "@/lib/utils";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD"];

interface Props {
  draft: TripDraft;
  setField: (patch: Partial<TripDraft>) => void;
}

export function Step3Budget({ draft, setField }: Props) {
  const budget = draft.budget ?? { amount: 1000, currency: "USD", flexibilityPct: 10 };
  const safeBudget = {
    amount: budget.amount ?? 1000,
    currency: budget.currency ?? "USD",
    flexibilityPct: budget.flexibilityPct ?? 10,
  };
  const range = budgetRange(safeBudget);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">What's your budget?</h2>
        <p className="text-sm text-muted-foreground">
          Total for the entire trip. We'll keep activities within your flex range.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <div>
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            type="number"
            min={1}
            value={budget.amount ?? ""}
            onChange={(e) =>
              setField({
                budget: { ...safeBudget, amount: Number(e.target.value) || 0 },
              })
            }
          />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Select
            value={safeBudget.currency}
            onValueChange={(v) => setField({ budget: { ...safeBudget, currency: v } })}
          >
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="flex">
          Flexibility: ±{safeBudget.flexibilityPct}% (
          {formatCurrency(range.min, safeBudget.currency)} –{" "}
          {formatCurrency(range.max, safeBudget.currency)})
        </Label>
        <Slider
          id="flex"
          className="mt-3"
          min={0}
          max={50}
          step={5}
          value={[safeBudget.flexibilityPct]}
          onValueChange={(v) =>
            setField({ budget: { ...safeBudget, flexibilityPct: v[0] } })
          }
        />
      </div>
    </div>
  );
}
