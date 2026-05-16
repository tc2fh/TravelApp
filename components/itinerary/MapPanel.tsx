"use client";

import { Loader } from "@googlemaps/js-api-loader";
import { useEffect, useRef } from "react";
import type { Activity } from "@/lib/schemas";
import { MapPin } from "lucide-react";

interface Props {
  activities: Activity[];
  highlightedId?: string;
  apiKey?: string;
}

export function MapPanel({ activities, highlightedId, apiKey }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  const located = activities.filter(
    (a) => a.location.lat != null && a.location.lng != null,
  );

  useEffect(() => {
    if (!apiKey || !ref.current) return;
    let cancelled = false;
    const loader = new Loader({ apiKey, version: "weekly" });
    loader.importLibrary("maps").then((maps) => {
      if (cancelled || !ref.current) return;
      mapRef.current = new maps.Map(ref.current, {
        center: { lat: 0, lng: 0 },
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    if (located.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    located.forEach((a, idx) => {
      const marker = new google.maps.Marker({
        position: { lat: a.location.lat!, lng: a.location.lng! },
        map: mapRef.current,
        label: { text: String(idx + 1), color: "white" },
        title: a.title,
      });
      bounds.extend(marker.getPosition()!);
      markersRef.current.push(marker);
    });
    mapRef.current.fitBounds(bounds, 64);
    if (located.length === 1) mapRef.current.setZoom(13);
  }, [located]);

  useEffect(() => {
    if (!highlightedId) return;
    const idx = located.findIndex((a) => a.id === highlightedId);
    if (idx < 0) return;
    const marker = markersRef.current[idx];
    if (!marker || !mapRef.current) return;
    mapRef.current.panTo(marker.getPosition()!);
    marker.setAnimation(google.maps.Animation.BOUNCE);
    setTimeout(() => marker.setAnimation(null), 1400);
  }, [highlightedId, located]);

  if (!apiKey) {
    return <FallbackMap activities={located} highlightedId={highlightedId} />;
  }
  return <div ref={ref} className="h-full w-full" aria-label="Map of activities" />;
}

function FallbackMap({
  activities,
  highlightedId,
}: {
  activities: Activity[];
  highlightedId?: string;
}) {
  return (
    <div
      className="flex h-full w-full flex-col gap-2 rounded-md border bg-muted p-3"
      aria-label="Map (text fallback — set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY for an interactive map)"
    >
      <p className="text-xs text-muted-foreground">
        Map preview (configure GOOGLE_MAPS_API_KEY to enable).
      </p>
      <ol className="space-y-1.5 text-sm">
        {activities.map((a, i) => (
          <li
            key={a.id}
            className={
              a.id === highlightedId
                ? "rounded bg-primary/10 px-2 py-1 font-medium"
                : "px-2 py-1"
            }
          >
            <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {i + 1}
            </span>
            <MapPin className="mr-1 inline h-3 w-3 text-muted-foreground" />
            {a.title}
            {a.location.lat != null
              ? ` (${a.location.lat.toFixed(2)}, ${a.location.lng?.toFixed(2)})`
              : ""}
          </li>
        ))}
        {activities.length === 0 ? (
          <li className="text-muted-foreground">No located activities for this day.</li>
        ) : null}
      </ol>
    </div>
  );
}
