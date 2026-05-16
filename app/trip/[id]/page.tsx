import { Suspense } from "react";
import { TripPageClient } from "@/components/itinerary/TripPageClient";

export default function TripPage({ params }: { params: { id: string } }) {
  const mapApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  return (
    <main className="container mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<p>Loading…</p>}>
        <TripPageClient tripId={params.id} mapApiKey={mapApiKey} />
      </Suspense>
    </main>
  );
}
