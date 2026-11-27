import { SUBURBS, CITIES } from "@/lib/constants";

export interface GeoPoint {
  lat: number;
  lng: number;
  label: string;
}

/** Resolves a free-text suburb/city query to a lat/lng centroid for distance filtering. */
export function resolveLocationQuery(query: string | undefined): GeoPoint | null {
  if (!query) return null;
  const q = query.trim().toLowerCase();
  if (!q) return null;

  for (const citySlug of Object.keys(SUBURBS)) {
    const match = SUBURBS[citySlug].find((s) => s.suburb.toLowerCase() === q || s.postcode === q);
    if (match) return { lat: match.lat, lng: match.lng, label: match.suburb };
  }
  for (const citySlug of Object.keys(SUBURBS)) {
    const match = SUBURBS[citySlug].find((s) => s.suburb.toLowerCase().includes(q));
    if (match) return { lat: match.lat, lng: match.lng, label: match.suburb };
  }
  const city = CITIES.find((c) => c.slug === q || c.label.toLowerCase() === q);
  if (city) return { lat: city.lat, lng: city.lng, label: city.label };

  return null;
}
