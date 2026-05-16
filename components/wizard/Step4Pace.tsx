"use client";

import { paceToTargets } from "@/lib/paceRules";
import type { Pace, TripDraft } from "@/lib/schemas";
import { cn } from "@/lib/utils";

interface Props {
  draft: TripDraft;
  setField: (patch: Partial<TripDraft>) => void;
}

const OPTIONS: Array<{ value: Pace; label: string }> = [
  { value: "relaxed", label: "Relaxed" },
  { value: "moderate", label: "Moderate" },
  { value: "packed", label: "Packed" },
];

export function Step4Pace({ draft, setField }: Props) {
  const selected = draft.pace;
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">How fast?</h2>
        <p className="text-sm text-muted-foreground">
          Pick a daily pace. You can change this later.
        </p>
      </header>

      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="sr-only">Daily pace</legend>
        {OPTIONS.map((o) => {
          const tgt = paceToTargets(o.value);
          const isSelected = selected === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer flex-col gap-2 rounded-md border p-4 transition-colors",
                isSelected
                  ? "border-primary bg-primary/5 ring-2 ring-primary"
                  : "hover:bg-accent",
              )}
            >
              <input
                type="radio"
                name="pace"
                value={o.value}
                checked={isSelected}
                onChange={() => setField({ pace: o.value })}
                className="sr-only"
              />
              <span className="text-lg font-semibold">{o.label}</span>
              <span className="text-sm text-muted-foreground">{tgt.description}</span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
