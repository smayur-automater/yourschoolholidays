import "server-only";
import { searchActivities } from "@/lib/data/activities";
import { CATEGORIES } from "@/lib/constants";
import type { ActivityWithVendor, CategoryKey, SearchFilters } from "@/lib/types/domain";

/**
 * AI service abstraction for YourSchoolHolidays.com.
 *
 * This is the one seam the product will plug a real LLM into later (natural
 * language search, a day planner, a full holiday planner — see the product
 * brief, section 11). Today `findActivities` is a deterministic, rule-based
 * parser: it extracts structured filters from the sentence and runs them
 * through the exact same `searchActivities` function the filter UI uses. It
 * is intentionally NOT dressed up to look like a model call — the UI labels
 * it "Smart search (rule-based)" rather than claiming AI, per the product
 * rule to never fake AI.
 *
 * `planDay` / `planHolidays` define the response shape a future LLM-backed
 * implementation will return, but are not implemented yet — callers should
 * treat them as "Coming Soon" and must not synthesize fake output.
 */

export interface AIFinderResult {
  filters: SearchFilters;
  explanation: string;
  activities: ActivityWithVendor[];
}

const AGE_WORDS: Record<string, number> = {
  toddler: 2,
  "two": 2,
  "three": 3,
  "four": 4,
  "five": 5,
  "six": 6,
  "seven": 7,
  "eight": 8,
  "nine": 9,
  "ten": 10,
  "eleven": 11,
  "twelve": 12,
  teen: 14,
};

function extractAgeBand(text: string): SearchFilters["ageBand"] | undefined {
  const digitMatch = text.match(/(\d{1,2})\s*(?:-|to)?\s*(?:year|yr)/i);
  let age: number | null = digitMatch ? Number(digitMatch[1]) : null;
  if (age == null) {
    for (const [word, value] of Object.entries(AGE_WORDS)) {
      if (text.toLowerCase().includes(word)) {
        age = value;
        break;
      }
    }
  }
  if (age == null) return undefined;
  if (age <= 2) return "0-2";
  if (age <= 5) return "3-5";
  if (age <= 8) return "6-8";
  if (age <= 12) return "9-12";
  return "13-17";
}

function extractBudget(text: string): SearchFilters["budget"] | undefined {
  const lower = text.toLowerCase();
  if (/\bfree\b/.test(lower)) return "free";
  const under = lower.match(/under\s*\$?(\d+)/);
  if (under) {
    const amount = Number(under[1]);
    if (amount <= 25) return "under-25";
    if (amount <= 50) return "under-50";
    return "under-100";
  }
  return undefined;
}

function extractEnvironment(text: string): SearchFilters["environment"] | undefined {
  const lower = text.toLowerCase();
  if (/\b(indoor|inside|raining|rainy)\b/.test(lower)) return "indoor";
  if (/\b(outdoor|outside|park|beach)\b/.test(lower)) return "outdoor";
  return undefined;
}

function extractDateMode(text: string): SearchFilters["dateMode"] | undefined {
  const lower = text.toLowerCase();
  if (/\btoday\b/.test(lower)) return "today";
  if (/\btomorrow\b/.test(lower)) return "tomorrow";
  if (/\bweekend\b/.test(lower)) return "weekend";
  if (/\bholiday/.test(lower)) return "holidays";
  return undefined;
}

function extractRadius(text: string): number | undefined {
  const match = text.match(/within\s*(\d+)\s*km/i);
  return match ? Number(match[1]) : undefined;
}

function extractCategories(text: string): CategoryKey[] {
  const lower = text.toLowerCase();
  return CATEGORIES.filter((c) => lower.includes(c.label.toLowerCase()) || lower.includes(c.key)).map((c) => c.key);
}

export async function findActivities(query: string, suburb?: string): Promise<AIFinderResult> {
  const filters: SearchFilters = {
    query: undefined,
    suburb,
    ageBand: extractAgeBand(query),
    budget: extractBudget(query),
    environment: extractEnvironment(query),
    dateMode: extractDateMode(query),
    radiusKm: extractRadius(query),
    categories: extractCategories(query),
    pageSize: 12,
  };

  const result = await searchActivities(filters);

  const parts: string[] = [];
  if (filters.ageBand) parts.push(`age ${filters.ageBand}`);
  if (filters.environment) parts.push(filters.environment);
  if (filters.dateMode) parts.push(filters.dateMode.replace("-", " "));
  if (filters.budget) parts.push(filters.budget.replace("-", " "));
  if (filters.categories?.length) parts.push(filters.categories.join(", "));
  if (filters.radiusKm) parts.push(`within ${filters.radiusKm}km`);

  const explanation = parts.length
    ? `Matched on: ${parts.join(" · ")}`
    : "Didn't find specific filters in that sentence — showing popular activities instead.";

  return { filters, explanation, activities: result.items };
}

export interface DayPlan {
  date: string;
  blocks: { time: string; activityId: string | null; label: string }[];
}

/** Not implemented — reserved shape for a future LLM-backed day planner. */
export async function planDay(): Promise<DayPlan | null> {
  return null;
}

/** Not implemented — reserved shape for a future LLM-backed holiday planner. */
export async function planHolidays(): Promise<DayPlan[] | null> {
  return null;
}
