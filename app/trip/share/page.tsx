import { Suspense } from "react";
import { SharedTripClient } from "@/components/itinerary/SharedTripClient";

export default function SharedTripPage() {
  const mapApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  return (
    <main className="container mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<p>Loading…</p>}>
        <SharedTripClient mapApiKey={mapApiKey} />
      </Suspense>
    </main>
  );
}
