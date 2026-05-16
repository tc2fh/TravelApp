"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DestinationAutocomplete } from "./DestinationAutocomplete";
import type { TripDraft } from "@/lib/schemas";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

interface Props {
  draft: TripDraft;
  setField: (patch: Partial<TripDraft>) => void;
}

export function Step1Destinations({ draft, setField }: Props) {
  const dests = draft.destinations ?? [];
  const totalNights = dests.reduce((acc, d) => acc + (d.nights ?? 1), 0);

  // Keep `days` aligned with sum of nights when user only edits nights.
  useEffect(() => {
    if (dests.length > 0 && (!draft.days || draft.days < totalNights)) {
      setField({ days: totalNights });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalNights]);

  function addDestination() {
    setField({
      destinations: [
        ...dests,
        { name: "", arrivalDay: dests.length + 1, nights: 1 },
      ],
    });
  }

  function updateDestination(idx: number, patch: Partial<(typeof dests)[number]>) {
    const next = [...dests];
    next[idx] = { ...next[idx], ...patch };
    let cursor = 1;
    for (const d of next) {
      d.arrivalDay = cursor;
      cursor += d.nights ?? 1;
    }
    setField({ destinations: next });
  }

  function removeDestination(idx: number) {
    const next = dests.filter((_, i) => i !== idx);
    let cursor = 1;
    for (const d of next) {
      d.arrivalDay = cursor;
      cursor += d.nights ?? 1;
    }
    setField({ destinations: next });
  }

  function move(idx: number, delta: number) {
    const target = idx + delta;
    if (target < 0 || target >= dests.length) return;
    const next = [...dests];
    [next[idx], next[target]] = [next[target], next[idx]];
    let cursor = 1;
    for (const d of next) {
      d.arrivalDay = cursor;
      cursor += d.nights ?? 1;
    }
    setField({ destinations: next });
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Where & how long?</h2>
        <p className="text-sm text-muted-foreground">
          Add one or more destinations and how many nights you'll spend in each.
        </p>
      </header>

      <div className="space-y-3">
        {dests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No destinations yet.</p>
        ) : null}
        {dests.map((d, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-[1fr_8rem_auto_auto_auto]"
          >
            <div>
              <Label className="sr-only" htmlFor={`dest-${idx}`}>
                Destination {idx + 1}
              </Label>
              <DestinationAutocomplete
                value={d.name ?? ""}
                onChange={(p) =>
                  updateDestination(idx, { name: p.name, placeId: p.placeId })
                }
              />
            </div>
            <div>
              <Label className="sr-only" htmlFor={`nights-${idx}`}>
                Nights for destination {idx + 1}
              </Label>
              <Input
                id={`nights-${idx}`}
                type="number"
                min={1}
                max={21}
                value={d.nights ?? 1}
                onChange={(e) =>
                  updateDestination(idx, {
                    nights: Math.max(1, Math.min(21, Number(e.target.value) || 1)),
                  })
                }
                aria-label={`Nights at destination ${idx + 1}`}
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => move(idx, -1)}
              aria-label="Move up"
              disabled={idx === 0}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => move(idx, 1)}
              aria-label="Move down"
              disabled={idx === dests.length - 1}
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => removeDestination(idx)}
              aria-label="Remove destination"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={addDestination}>
          + Add destination
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="totalDays">Total days (1–21)</Label>
          <Input
            id="totalDays"
            type="number"
            min={1}
            max={21}
            value={draft.days ?? ""}
            onChange={(e) =>
              setField({ days: Math.max(1, Math.min(21, Number(e.target.value) || 1)) })
            }
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {totalNights} night{totalNights === 1 ? "" : "s"} across destinations.
          </p>
        </div>
        <div>
          <Label htmlFor="startDate">Start date (optional)</Label>
          <Input
            id="startDate"
            type="date"
            value={draft.startDate ?? ""}
            onChange={(e) => setField({ startDate: e.target.value || undefined })}
          />
        </div>
      </div>
    </div>
  );
}
