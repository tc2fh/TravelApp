"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { decodeShare, type SharePayload } from "@/lib/storage/share";
import { ItineraryView } from "./ItineraryView";

export function SharedTripClient({ mapApiKey }: { mapApiKey?: string }) {
  const [payload, setPayload] = useState<SharePayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const hash = window.location.hash;
      const match = hash.match(/^#share=(.+)$/);
      if (!match) {
        setError("No share token in URL.");
        return;
      }
      try {
        const decoded = await decodeShare(match[1]);
        setPayload(decoded);
      } catch {
        setError("This share link is invalid or corrupted.");
      }
    }
    void load();
  }, []);

  if (error) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
        <Link href="/" className="text-primary underline">
          Back home
        </Link>
      </div>
    );
  }
  if (!payload) {
    return <p>Loading shared trip…</p>;
  }
  return (
    <div className="space-y-3">
      <p className="rounded-md border bg-muted px-3 py-2 text-xs text-muted-foreground">
        Read-only shared itinerary. Changes won't be saved.
      </p>
      <ItineraryView
        tripInput={payload.tripInput}
        initialItinerary={payload.itinerary}
        mapApiKey={mapApiKey}
      />
    </div>
  );
}
