import { findCity, searchMockPlaces, type PlaceResult } from "./mock";
import { log } from "../log";
import type { Activity, Itinerary } from "../schemas";

const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 500;

interface CacheEntry {
  expiresAt: number;
  value: PlaceResult[];
}

const cache = new Map<string, CacheEntry>();

function cacheGet(key: string): PlaceResult[] | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return undefined;
  }
  // LRU touch.
  cache.delete(key);
  cache.set(key, entry);
  return entry.value;
}

function cacheSet(key: string, value: PlaceResult[]) {
  if (cache.size >= MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + TTL_MS });
}

interface GoogleSearchTextResponse {
  places?: Array<{
    id: string;
    displayName?: { text: string };
    formattedAddress?: string;
    location?: { latitude: number; longitude: number };
    types?: string[];
  }>;
}

async function googleSearchText(
  q: string,
  type?: string,
): Promise<PlaceResult[]> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return searchMockPlaces(q, type);

  try {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.types",
      },
      body: JSON.stringify({ textQuery: q, maxResultCount: 8 }),
    });
    if (!res.ok) {
      log.warn("places api error", { status: res.status });
      return [];
    }
    const json = (await res.json()) as GoogleSearchTextResponse;
    return (json.places ?? []).map((p) => ({
      placeId: p.id,
      name: p.displayName?.text ?? "",
      address: p.formattedAddress ?? "",
      lat: p.location?.latitude ?? 0,
      lng: p.location?.longitude ?? 0,
      types: p.types ?? [],
    }));
  } catch (err) {
    log.warn("places api threw", { err: String(err) });
    return [];
  }
}

export async function placesSearch(
  q: string,
  type?: string,
): Promise<PlaceResult[]> {
  const key = `${type ?? ""}|${q.toLowerCase()}`;
  const cached = cacheGet(key);
  if (cached) return cached;
  const results = await googleSearchText(q, type);
  cacheSet(key, results);
  return results;
}

// Look up the centroid of a destination string for biasing activity searches.
async function destinationCentroid(name: string): Promise<PlaceResult | undefined> {
  const fromMock = findCity(name);
  if (fromMock) return fromMock;
  const results = await placesSearch(name, "city");
  return results[0];
}

export async function enrichItinerary(itinerary: Itinerary): Promise<Itinerary> {
  const centroidCache = new Map<string, PlaceResult | undefined>();

  const enrichedDays = await Promise.all(
    itinerary.days.map(async (day) => {
      let centroid = centroidCache.get(day.destination);
      if (!centroid) {
        centroid = await destinationCentroid(day.destination);
        centroidCache.set(day.destination, centroid);
      }
      const activities = await Promise.all(
        day.activities.map((a) => enrichActivity(a, day.destination, centroid)),
      );
      return { ...day, activities };
    }),
  );

  const newWarnings: string[] = [];
  for (const day of enrichedDays) {
    for (const a of day.activities) {
      if (a.notes?.includes("not verified")) {
        newWarnings.push(`Unverified venue: ${a.title} (day ${day.dayNumber}).`);
      }
    }
  }
  return {
    ...itinerary,
    days: enrichedDays,
    warnings: Array.from(new Set([...itinerary.warnings, ...newWarnings])),
  };
}

async function enrichActivity(
  a: Activity,
  destination: string,
  centroid: PlaceResult | undefined,
): Promise<Activity> {
  // Already enriched, skip.
  if (a.location.placeId && a.location.lat != null && a.location.lng != null) {
    return a;
  }
  const q = a.location.name
    ? `${a.location.name}, ${destination}`
    : `${a.title}, ${destination}`;
  const results = await placesSearch(q);
  if (results.length === 0) {
    if (centroid) {
      return {
        ...a,
        location: { ...a.location, lat: centroid.lat, lng: centroid.lng },
        notes: "Location not verified — confirm before traveling.",
      };
    }
    return {
      ...a,
      notes: "Location not verified — confirm before traveling.",
    };
  }
  const top = results[0];
  return {
    ...a,
    location: {
      name: a.location.name || top.name,
      address: top.address,
      lat: top.lat,
      lng: top.lng,
      placeId: top.placeId,
    },
  };
}
