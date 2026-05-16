// Static fallback list of popular destinations + a tiny corpus for venue
// enrichment. Used when GOOGLE_MAPS_API_KEY is not configured.

export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  types: string[];
}

const CITIES: PlaceResult[] = [
  { placeId: "mock_tokyo", name: "Tokyo, Japan", address: "Tokyo, Japan", lat: 35.6762, lng: 139.6503, types: ["locality"] },
  { placeId: "mock_kyoto", name: "Kyoto, Japan", address: "Kyoto, Japan", lat: 35.0116, lng: 135.7681, types: ["locality"] },
  { placeId: "mock_paris", name: "Paris, France", address: "Paris, France", lat: 48.8566, lng: 2.3522, types: ["locality"] },
  { placeId: "mock_rome", name: "Rome, Italy", address: "Rome, Italy", lat: 41.9028, lng: 12.4964, types: ["locality"] },
  { placeId: "mock_florence", name: "Florence, Italy", address: "Florence, Italy", lat: 43.7696, lng: 11.2558, types: ["locality"] },
  { placeId: "mock_lisbon", name: "Lisbon, Portugal", address: "Lisbon, Portugal", lat: 38.7223, lng: -9.1393, types: ["locality"] },
  { placeId: "mock_barcelona", name: "Barcelona, Spain", address: "Barcelona, Spain", lat: 41.3851, lng: 2.1734, types: ["locality"] },
  { placeId: "mock_madrid", name: "Madrid, Spain", address: "Madrid, Spain", lat: 40.4168, lng: -3.7038, types: ["locality"] },
  { placeId: "mock_london", name: "London, United Kingdom", address: "London, UK", lat: 51.5074, lng: -0.1278, types: ["locality"] },
  { placeId: "mock_nyc", name: "New York, NY, USA", address: "New York, NY, USA", lat: 40.7128, lng: -74.006, types: ["locality"] },
  { placeId: "mock_la", name: "Los Angeles, CA, USA", address: "Los Angeles, CA, USA", lat: 34.0522, lng: -118.2437, types: ["locality"] },
  { placeId: "mock_sf", name: "San Francisco, CA, USA", address: "San Francisco, CA, USA", lat: 37.7749, lng: -122.4194, types: ["locality"] },
  { placeId: "mock_chicago", name: "Chicago, IL, USA", address: "Chicago, IL, USA", lat: 41.8781, lng: -87.6298, types: ["locality"] },
  { placeId: "mock_mexico_city", name: "Mexico City, Mexico", address: "Mexico City, Mexico", lat: 19.4326, lng: -99.1332, types: ["locality"] },
  { placeId: "mock_buenos_aires", name: "Buenos Aires, Argentina", address: "Buenos Aires, Argentina", lat: -34.6037, lng: -58.3816, types: ["locality"] },
  { placeId: "mock_rio", name: "Rio de Janeiro, Brazil", address: "Rio de Janeiro, Brazil", lat: -22.9068, lng: -43.1729, types: ["locality"] },
  { placeId: "mock_bangkok", name: "Bangkok, Thailand", address: "Bangkok, Thailand", lat: 13.7563, lng: 100.5018, types: ["locality"] },
  { placeId: "mock_singapore", name: "Singapore", address: "Singapore", lat: 1.3521, lng: 103.8198, types: ["locality"] },
  { placeId: "mock_sydney", name: "Sydney, Australia", address: "Sydney, Australia", lat: -33.8688, lng: 151.2093, types: ["locality"] },
  { placeId: "mock_cape_town", name: "Cape Town, South Africa", address: "Cape Town, South Africa", lat: -33.9249, lng: 18.4241, types: ["locality"] },
];

export function searchMockPlaces(q: string, type?: string): PlaceResult[] {
  const lower = q.toLowerCase().trim();
  if (!lower) return [];
  const results = CITIES.filter((c) => c.name.toLowerCase().includes(lower));
  if (type === "city") return results;
  return results.slice(0, 8);
}

export function findCity(name: string): PlaceResult | undefined {
  const lower = name.toLowerCase().trim();
  return CITIES.find(
    (c) =>
      c.name.toLowerCase() === lower ||
      c.name.toLowerCase().split(",")[0] === lower.split(",")[0],
  );
}
