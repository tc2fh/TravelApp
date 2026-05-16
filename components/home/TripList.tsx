"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listTrips, type StoredTrip } from "@/lib/storage/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { t } from "@/lib/i18n";

export function TripList() {
  const [trips, setTrips] = useState<StoredTrip[] | null>(null);

  useEffect(() => {
    listTrips()
      .then(setTrips)
      .catch(() => setTrips([]));
  }, []);

  if (trips === null) {
    return <p className="text-sm text-muted-foreground">Loading trips…</p>;
  }
  if (trips.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("home.empty")}</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {trips.map((trip) => (
        <li key={trip.tripInput.id}>
          <Link
            href={`/trip/${trip.tripInput.id}`}
            className="block rounded-md border bg-background p-4 transition-colors hover:bg-accent"
          >
            <div className="font-medium">
              {trip.tripInput.destinations.map((d) => d.name.split(",")[0]).join(" → ")}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {trip.tripInput.days} day{trip.tripInput.days === 1 ? "" : "s"} ·{" "}
              {formatCurrency(
                trip.itinerary.totalEstimatedCost.amount,
                trip.itinerary.totalEstimatedCost.currency,
              )}{" "}
              · edited {formatDate(trip.updatedAt)}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
