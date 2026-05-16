"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DietaryRestriction, TripDraft } from "@/lib/schemas";

interface Props {
  draft: TripDraft;
  setField: (patch: Partial<TripDraft>) => void;
}

const OPTIONS: Array<{ value: DietaryRestriction; label: string }> = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "gluten_free", label: "Gluten-free" },
  { value: "dairy_free", label: "Dairy-free" },
  { value: "nut_allergy", label: "Nut allergy" },
  { value: "shellfish_allergy", label: "Shellfish allergy" },
  { value: "halal", label: "Halal" },
  { value: "kosher", label: "Kosher" },
  { value: "low_sodium", label: "Low sodium" },
  { value: "diabetic_friendly", label: "Diabetic-friendly" },
];

export function Step5Dietary({ draft, setField }: Props) {
  const selected = new Set(draft.dietary ?? []);
  function toggle(v: DietaryRestriction) {
    const next = new Set(selected);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    setField({ dietary: Array.from(next) });
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Any dietary restrictions?</h2>
        <p className="text-sm text-muted-foreground">
          We'll only suggest places that accommodate every restriction you pick.
        </p>
      </header>

      <ul className="grid gap-2 sm:grid-cols-2">
        {OPTIONS.map((o) => (
          <li key={o.value}>
            <label className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-accent">
              <Checkbox
                checked={selected.has(o.value)}
                onCheckedChange={() => toggle(o.value)}
                aria-label={o.label}
              />
              <span>{o.label}</span>
            </label>
          </li>
        ))}
      </ul>

      <div>
        <Label htmlFor="notes">Other notes (optional)</Label>
        <Input
          id="notes"
          value={draft.notes ?? ""}
          onChange={(e) => setField({ notes: e.target.value })}
          placeholder="e.g., 'no peanuts; one wheelchair user'"
        />
      </div>
    </div>
  );
}
