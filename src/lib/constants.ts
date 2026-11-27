import type { Category, InterestKey } from "@/lib/types/domain";

export const CATEGORIES: Category[] = [
  { key: "sport", label: "Sport", emoji: "⚽" },
  { key: "stem", label: "STEM", emoji: "🧪" },
  { key: "art", label: "Art", emoji: "🎨" },
  { key: "music", label: "Music", emoji: "🎵" },
  { key: "cooking", label: "Cooking", emoji: "🧑‍🍳" },
  { key: "adventure", label: "Adventure", emoji: "🧭" },
  { key: "nature", label: "Nature", emoji: "🌳" },
  { key: "camps", label: "Camps", emoji: "🏕" },
  { key: "indoor-play", label: "Indoor Play", emoji: "🧸" },
  { key: "museums", label: "Museums", emoji: "🏛" },
  { key: "libraries", label: "Libraries", emoji: "📚" },
  { key: "events", label: "Events", emoji: "🎉" },
  { key: "education", label: "Education", emoji: "✏️" },
  { key: "creative", label: "Creative", emoji: "✨" },
  { key: "animals", label: "Animals", emoji: "🐾" },
];

export const INTERESTS: { key: InterestKey; label: string; emoji: string }[] = [
  { key: "sport", label: "Sport", emoji: "⚽" },
  { key: "stem", label: "STEM", emoji: "🧪" },
  { key: "art", label: "Art", emoji: "🎨" },
  { key: "music", label: "Music", emoji: "🎵" },
  { key: "cooking", label: "Cooking", emoji: "🧑‍🍳" },
  { key: "nature", label: "Nature", emoji: "🌳" },
  { key: "animals", label: "Animals", emoji: "🐾" },
  { key: "technology", label: "Technology", emoji: "🎮" },
  { key: "education", label: "Education", emoji: "📚" },
  { key: "performing-arts", label: "Performing Arts", emoji: "🎭" },
];

export const AGE_BANDS = [
  { key: "0-2", label: "0–2 yrs", min: 0, max: 2 },
  { key: "3-5", label: "3–5 yrs", min: 3, max: 5 },
  { key: "6-8", label: "6–8 yrs", min: 6, max: 8 },
  { key: "9-12", label: "9–12 yrs", min: 9, max: 12 },
  { key: "13-17", label: "Teens", min: 13, max: 17 },
] as const;

export const BUDGETS = [
  { key: "free", label: "Free only", max: 0 },
  { key: "under-25", label: "Under $25", max: 25 },
  { key: "under-50", label: "Under $50", max: 50 },
  { key: "under-100", label: "Under $100", max: 100 },
  { key: "any", label: "Any price", max: Infinity },
] as const;

export const CITIES = [
  { slug: "sydney", label: "Sydney", state: "NSW", lat: -33.8688, lng: 151.2093 },
  { slug: "melbourne", label: "Melbourne", state: "VIC", lat: -37.8136, lng: 144.9631 },
  { slug: "brisbane", label: "Brisbane", state: "QLD", lat: -27.4698, lng: 153.0251 },
] as const;

export const SUBURBS: Record<string, { suburb: string; postcode: string; lat: number; lng: number }[]> = {
  sydney: [
    { suburb: "Parramatta", postcode: "2150", lat: -33.8148, lng: 151.0011 },
    { suburb: "Ryde", postcode: "2112", lat: -33.8182, lng: 151.1041 },
    { suburb: "Rhodes", postcode: "2138", lat: -33.831, lng: 151.0873 },
    { suburb: "Chatswood", postcode: "2067", lat: -33.7969, lng: 151.1816 },
    { suburb: "North Sydney", postcode: "2060", lat: -33.8397, lng: 151.2073 },
    { suburb: "Newtown", postcode: "2042", lat: -33.8978, lng: 151.1797 },
    { suburb: "Bondi", postcode: "2026", lat: -33.8915, lng: 151.2767 },
    { suburb: "Manly", postcode: "2095", lat: -33.7971, lng: 151.2857 },
    { suburb: "Surry Hills", postcode: "2010", lat: -33.8846, lng: 151.2109 },
    { suburb: "Hurstville", postcode: "2220", lat: -33.9669, lng: 151.1021 },
  ],
  melbourne: [
    { suburb: "South Yarra", postcode: "3141", lat: -37.8389, lng: 144.9931 },
    { suburb: "St Kilda", postcode: "3182", lat: -37.8676, lng: 144.9811 },
    { suburb: "Richmond", postcode: "3121", lat: -37.8225, lng: 145.0 },
    { suburb: "Brunswick", postcode: "3056", lat: -37.7659, lng: 144.9593 },
    { suburb: "Box Hill", postcode: "3128", lat: -37.8192, lng: 145.1225 },
  ],
  brisbane: [
    { suburb: "Fortitude Valley", postcode: "4006", lat: -27.4565, lng: 153.0351 },
    { suburb: "South Bank", postcode: "4101", lat: -27.4766, lng: 153.0185 },
    { suburb: "Chermside", postcode: "4032", lat: -27.3851, lng: 153.0351 },
  ],
};

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.key, c]));

/** Demo "next school holidays" window, relative to whenever the server started. */
function daysFromNow(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export const SCHOOL_HOLIDAYS_START = daysFromNow(6);
export const SCHOOL_HOLIDAYS_END = daysFromNow(20);

function nextWeekendOffsets(): [number, number] {
  const dow = new Date().getDay(); // 0=Sun..6=Sat
  if (dow === 6) return [0, 1]; // today is Saturday
  if (dow === 0) return [0, 0]; // today is Sunday
  const toSat = 6 - dow;
  return [toSat, toSat + 1];
}

export const [WEEKEND_START_OFFSET, WEEKEND_END_OFFSET] = nextWeekendOffsets();

export { daysFromNow };
