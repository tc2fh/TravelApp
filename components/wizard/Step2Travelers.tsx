"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ageBandsInOrder, bandLabel } from "@/lib/ageBands";
import type { AgeBand, TripDraft } from "@/lib/schemas";
import { Minus, Plus } from "lucide-react";

interface Props {
  draft: TripDraft;
  setField: (patch: Partial<TripDraft>) => void;
}

export function Step2Travelers({ draft, setField }: Props) {
  const count = draft.travelers?.count ?? 1;
  const bands: AgeBand[] = draft.travelers?.ageBands ?? ["adult"];

  function setCount(next: number) {
    const clamped = Math.max(1, Math.min(12, next));
    const nextBands = [...bands];
    while (nextBands.length < clamped) nextBands.push("adult");
    nextBands.length = clamped;
    setField({ travelers: { count: clamped, ageBands: nextBands } });
  }

  function setBand(i: number, b: AgeBand) {
    const nextBands = [...bands];
    nextBands[i] = b;
    setField({ travelers: { count, ageBands: nextBands } });
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Who's going?</h2>
        <p className="text-sm text-muted-foreground">
          Up to 12 travelers. Pick an age range for each.
        </p>
      </header>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setCount(count - 1)}
          aria-label="Remove traveler"
          disabled={count <= 1}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span aria-live="polite" className="min-w-12 text-center text-lg font-medium">
          {count}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setCount(count + 1)}
          aria-label="Add traveler"
          disabled={count >= 12}
        >
          <Plus className="h-4 w-4" />
        </Button>
        <span className="text-sm text-muted-foreground">
          {count === 1 ? "traveler" : "travelers"}
        </span>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {bands.map((band, i) => (
          <li key={i} className="rounded-md border p-3">
            <Label htmlFor={`band-${i}`}>Traveler {i + 1}</Label>
            <Select value={band} onValueChange={(v) => setBand(i, v as AgeBand)}>
              <SelectTrigger id={`band-${i}`} className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ageBandsInOrder.map((b) => (
                  <SelectItem key={b} value={b}>
                    {bandLabel(b)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </li>
        ))}
      </ul>
    </div>
  );
}
