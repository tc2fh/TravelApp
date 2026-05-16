"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ItineraryView } from "./ItineraryView";
import { LoadingItinerary } from "./LoadingItinerary";
import { getTrip, saveTrip } from "@/lib/storage/db";
import { t } from "@/lib/i18n";
import type { Itinerary, TripInput } from "@/lib/schemas";

interface Props {
  tripId: string;
  mapApiKey?: string;
}

export function TripPageClient({ tripId, mapApiKey }: Props) {
  const router = useRouter();
  const search = useSearchParams();
  const isNew = search.get("new") === "1";

  const [tripInput, setTripInput] = useState<TripInput | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      // First, look in IndexedDB.
      try {
        const stored = await getTrip(tripId);
        if (stored && !cancelled) {
          setTripInput(stored.tripInput);
          setItinerary(stored.itinerary);
          setLoading(false);
          return;
        }
      } catch {
        // ignore; fall through to "new"
      }

      if (!isNew) {
        if (!cancelled) {
          setError("Trip not found.");
          setLoading(false);
        }
        return;
      }

      // New trip: read pending input from sessionStorage, then call the API.
      const raw = sessionStorage.getItem(`pending-trip:${tripId}`);
      if (!raw) {
        if (!cancelled) {
          setError("No pending trip data found. Please start over.");
          setLoading(false);
        }
        return;
      }
      const input = JSON.parse(raw) as TripInput;
      sessionStorage.removeItem(`pending-trip:${tripId}`);
      setTripInput(input);
      await generate(input, cancelled);
    }
    void init();
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  async function generate(input: TripInput, cancelled?: boolean) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      if (!cancelled) {
        setError(t("gen.offline"));
        setLoading(false);
      }
      return;
    }
    abortRef.current = new AbortController();
    try {
      const res = await fetch("/api/itinerary/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: abortRef.current.signal,
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const next = (await res.json()) as Itinerary;
      if (cancelled) return;
      setItinerary(next);
      try {
        await saveTrip(input, next);
      } catch {
        // ignore
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      if (!cancelled) setError(t("gen.error"));
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  function cancel() {
    abortRef.current?.abort();
    router.push("/plan");
  }

  if (loading) {
    return <LoadingItinerary onCancel={cancel} />;
  }
  if (error) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
        <div className="flex gap-2">
          {tripInput ? (
            <Button
              onClick={() => {
                setError(null);
                setLoading(true);
                void generate(tripInput);
              }}
            >
              {t("gen.retry")}
            </Button>
          ) : null}
          <Button variant="outline" asChild>
            <Link href="/plan">Edit input</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (!tripInput || !itinerary) {
    return (
      <p className="text-muted-foreground">
        Couldn't load this trip. <Link href="/" className="underline">Back home</Link>.
      </p>
    );
  }
  return <ItineraryView tripInput={tripInput} initialItinerary={itinerary} mapApiKey={mapApiKey} />;
}
