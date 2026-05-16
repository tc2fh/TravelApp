"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActivityCard } from "./ActivityCard";
import { BudgetMeter } from "./BudgetMeter";
import { MapPanel } from "./MapPanel";
import { useToast } from "@/components/ui/toast";
import { saveTrip } from "@/lib/storage/db";
import { encodeShare } from "@/lib/storage/share";
import { t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import type { Activity, Itinerary, ItineraryDay, TripInput } from "@/lib/schemas";
import { Download, RefreshCcw, Share2 } from "lucide-react";

interface Props {
  tripInput: TripInput;
  initialItinerary: Itinerary;
  mapApiKey?: string;
}

export function ItineraryView({ tripInput, initialItinerary, mapApiKey }: Props) {
  const [itinerary, setItinerary] = useState(initialItinerary);
  const [selectedDay, setSelectedDay] = useState(itinerary.days[0]?.dayNumber ?? 1);
  const [highlightedId, setHighlightedId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const totalCost = useMemo(
    () =>
      itinerary.days
        .flatMap((d) => d.activities)
        .reduce((acc, a) => acc + a.estimatedCost.amount, 0),
    [itinerary],
  );

  const persist = useCallback(
    async (next: Itinerary) => {
      setItinerary(next);
      try {
        await saveTrip(tripInput, next);
      } catch {
        // ignore storage failures (e.g., private browsing)
      }
    },
    [tripInput],
  );

  const regenerateAll = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/itinerary/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tripInput),
      });
      if (!res.ok) throw new Error("regenerate failed");
      const next = (await res.json()) as Itinerary;
      await persist(next);
      toast.publish({ title: "Itinerary regenerated." });
    } catch {
      toast.publish({ title: t("gen.error") });
    } finally {
      setBusy(false);
    }
  }, [tripInput, persist, toast]);

  const regenerateDay = useCallback(
    async (dayNumber: number) => {
      setBusy(true);
      try {
        const res = await fetch("/api/itinerary/regenerate-day", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tripInput,
            currentItinerary: itinerary,
            dayNumber,
          }),
        });
        if (!res.ok) throw new Error("day regenerate failed");
        const newDay = (await res.json()) as ItineraryDay;
        const next: Itinerary = {
          ...itinerary,
          days: itinerary.days.map((d) => (d.dayNumber === dayNumber ? newDay : d)),
        };
        next.totalEstimatedCost = {
          amount: next.days
            .flatMap((d) => d.activities)
            .reduce((acc, a) => acc + a.estimatedCost.amount, 0),
          currency: tripInput.budget.currency,
        };
        await persist(next);
        toast.publish({ title: `Day ${dayNumber} regenerated.` });
      } catch {
        toast.publish({ title: t("gen.error") });
      } finally {
        setBusy(false);
      }
    },
    [tripInput, itinerary, persist, toast],
  );

  const replaceActivity = useCallback(
    async (dayNumber: number, activityId: string, instruction?: string) => {
      setBusy(true);
      try {
        const res = await fetch("/api/itinerary/replace-activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tripInput,
            currentItinerary: itinerary,
            dayNumber,
            activityId,
            instruction,
          }),
        });
        if (!res.ok) throw new Error("replace failed");
        const newActivity = (await res.json()) as Activity;
        const next: Itinerary = {
          ...itinerary,
          days: itinerary.days.map((d) =>
            d.dayNumber === dayNumber
              ? {
                  ...d,
                  activities: d.activities.map((a) =>
                    a.id === activityId ? newActivity : a,
                  ),
                }
              : d,
          ),
        };
        next.totalEstimatedCost = {
          amount: next.days
            .flatMap((d) => d.activities)
            .reduce((acc, a) => acc + a.estimatedCost.amount, 0),
          currency: tripInput.budget.currency,
        };
        await persist(next);
      } catch {
        toast.publish({ title: t("gen.error") });
      } finally {
        setBusy(false);
      }
    },
    [tripInput, itinerary, persist, toast],
  );

  const editActivityTime = useCallback(
    (dayNumber: number, activityId: string, start: string, end: string) => {
      const next: Itinerary = {
        ...itinerary,
        days: itinerary.days.map((d) =>
          d.dayNumber === dayNumber
            ? {
                ...d,
                activities: d.activities.map((a) =>
                  a.id === activityId ? { ...a, startTime: start, endTime: end } : a,
                ),
              }
            : d,
        ),
      };
      void persist(next);
    },
    [itinerary, persist],
  );

  const deleteActivity = useCallback(
    (dayNumber: number, activityId: string) => {
      const next: Itinerary = {
        ...itinerary,
        days: itinerary.days.map((d) =>
          d.dayNumber === dayNumber
            ? { ...d, activities: d.activities.filter((a) => a.id !== activityId) }
            : d,
        ),
      };
      next.totalEstimatedCost = {
        amount: next.days
          .flatMap((d) => d.activities)
          .reduce((acc, a) => acc + a.estimatedCost.amount, 0),
        currency: tripInput.budget.currency,
      };
      void persist(next);
    },
    [itinerary, persist, tripInput.budget.currency],
  );

  const exportPdf = useCallback(async () => {
    const { generateItineraryPdf } = await import("@/lib/pdf/generate");
    const blob = await generateItineraryPdf(tripInput, itinerary);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `itinerary-${tripInput.id.slice(0, 8)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }, [tripInput, itinerary]);

  const share = useCallback(async () => {
    const token = await encodeShare({ tripInput, itinerary });
    const url = `${window.location.origin}/trip/share#share=${token}`;
    await navigator.clipboard.writeText(url);
    toast.publish({ title: t("trip.shared") });
  }, [tripInput, itinerary, toast]);

  const currentDay = itinerary.days.find((d) => d.dayNumber === selectedDay) ?? itinerary.days[0];

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight">
            {tripInput.destinations.map((d) => d.name.split(",")[0]).join(" → ")}
          </h1>
          <span className="text-sm text-muted-foreground">
            {tripInput.days} day{tripInput.days === 1 ? "" : "s"}
            {tripInput.startDate ? ` · starts ${formatDate(tripInput.startDate)}` : ""}
          </span>
        </div>
        <BudgetMeter total={totalCost} budget={tripInput.budget} />
      </header>

      {itinerary.warnings.length > 0 ? (
        <Card>
          <CardHeader className="pb-2">
            <h2 className="text-sm font-semibold">Warnings</h2>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {itinerary.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Tabs
          value={String(selectedDay)}
          onValueChange={(v) => setSelectedDay(Number(v))}
          className="space-y-4"
        >
          <TabsList className="flex flex-wrap">
            {itinerary.days.map((d) => (
              <TabsTrigger key={d.dayNumber} value={String(d.dayNumber)}>
                Day {d.dayNumber}
              </TabsTrigger>
            ))}
          </TabsList>

          {itinerary.days.map((d) => (
            <TabsContent key={d.dayNumber} value={String(d.dayNumber)} className="space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    Day {d.dayNumber} — {d.destination}
                    {d.date ? ` (${formatDate(d.date)})` : ""}
                  </h2>
                  <p className="text-sm text-muted-foreground">{d.summary}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => regenerateDay(d.dayNumber)}
                  disabled={busy}
                >
                  <RefreshCcw className="mr-2 h-4 w-4" />
                  {t("trip.regenerateDay")}
                </Button>
              </div>
              <div className="space-y-3">
                {d.activities.map((a) => (
                  <ActivityCard
                    key={a.id}
                    activity={a}
                    loading={busy}
                    onReplace={(instruction) => replaceActivity(d.dayNumber, a.id, instruction)}
                    onEditTime={(s, e) => editActivityTime(d.dayNumber, a.id, s, e)}
                    onDelete={() => deleteActivity(d.dayNumber, a.id)}
                    onViewMap={() => setHighlightedId(a.id)}
                  />
                ))}
                {d.activities.length === 0 ? (
                  <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                    No activities for this day. Try regenerating.
                  </p>
                ) : null}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <aside className="hidden h-[600px] lg:block">
          <MapPanel
            activities={currentDay?.activities ?? []}
            highlightedId={highlightedId}
            apiKey={mapApiKey}
          />
        </aside>
      </div>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:px-0">
        <Button variant="outline" onClick={regenerateAll} disabled={busy}>
          <RefreshCcw className="mr-2 h-4 w-4" /> {t("trip.regenerate")}
        </Button>
        <Button variant="outline" onClick={exportPdf}>
          <Download className="mr-2 h-4 w-4" /> {t("trip.exportPdf")}
        </Button>
        <Button variant="outline" onClick={share}>
          <Share2 className="mr-2 h-4 w-4" /> {t("trip.share")}
        </Button>
      </div>

      <div className="lg:hidden">
        <h2 className="mb-2 text-sm font-semibold">Map</h2>
        <div className="h-[300px]">
          <MapPanel
            activities={currentDay?.activities ?? []}
            highlightedId={highlightedId}
            apiKey={mapApiKey}
          />
        </div>
      </div>
    </div>
  );
}
