/**
 * Core domain types for YourSchoolHolidays.com.
 * These mirror the relational schema in supabase/migrations and are the
 * shared contract between the Supabase-backed repo and the local dev repo
 * (see src/lib/data/getRepo.ts).
 */

export type UserRole = "parent" | "vendor" | "admin";

export interface AppUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  createdAt: string;
}

export interface Location {
  suburb: string;
  postcode: string;
  city: string;
  state: string;
  country: string;
  lat: number;
  lng: number;
}

export type AgeBand = "0-2" | "3-5" | "6-8" | "9-12" | "13-17";

export interface Child {
  id: string;
  parentId: string;
  name: string;
  birthYear: number;
  interests: InterestKey[];
}

export type InterestKey =
  | "sport"
  | "stem"
  | "art"
  | "music"
  | "cooking"
  | "nature"
  | "animals"
  | "technology"
  | "education"
  | "performing-arts";

export type BudgetKey = "free" | "under-25" | "under-50" | "under-100" | "any";

export interface ParentPreferences {
  parentId: string;
  homeLocation: Pick<Location, "suburb" | "postcode" | "city" | "state"> | null;
  budget: BudgetKey;
  interests: InterestKey[];
  updatedAt: string;
}

export type VendorStatus = "pending" | "approved" | "suspended";
export type VendorPlan = "free" | "pro" | "business";

export interface Vendor {
  id: string;
  ownerUserId: string;
  name: string;
  slug: string;
  description: string;
  logoUrl: string | null;
  website: string | null;
  status: VendorStatus;
  plan: VendorPlan;
  verified: boolean;
  location: Location;
  createdAt: string;
}

export type CategoryKey =
  | "sport"
  | "stem"
  | "art"
  | "music"
  | "cooking"
  | "adventure"
  | "nature"
  | "camps"
  | "indoor-play"
  | "museums"
  | "libraries"
  | "events"
  | "education"
  | "creative"
  | "animals";

export interface Category {
  key: CategoryKey;
  label: string;
  emoji: string;
}

export type Environment = "indoor" | "outdoor" | "both";
export type PriceType = "free" | "paid";
export type ActivityStatus = "draft" | "pending" | "approved" | "rejected" | "expired";

export interface ActivityDateRange {
  startDate: string; // ISO date
  endDate: string; // ISO date
  daysOfWeek?: number[]; // 0=Sun..6=Sat, for recurring activities
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
}

export interface ActivityImage {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface Activity {
  id: string;
  vendorId: string;
  title: string;
  slug: string;
  citySlug: string;
  summary: string;
  description: string;
  whatToExpect: string[];
  parentNotes: string[];
  categories: CategoryKey[];
  ageMin: number;
  ageMax: number;
  environment: Environment;
  priceType: PriceType;
  priceFrom: number | null;
  priceTo: number | null;
  currency: "AUD";
  durationMinutes: number | null;
  location: Location;
  dateRanges: ActivityDateRange[];
  images: ActivityImage[];
  bookingUrl: string;
  accessibilityInfo: string | null;
  cancellationInfo: string | null;
  status: ActivityStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityWithVendor extends Activity {
  vendor: Pick<Vendor, "id" | "name" | "slug" | "verified" | "logoUrl">;
  distanceKm?: number;
}

export interface Review {
  id: string;
  activityId: string;
  parentId: string;
  rating: number;
  body: string;
  createdAt: string;
}

export interface SavedActivity {
  id: string;
  parentId: string;
  activityId: string;
  createdAt: string;
}

export interface BookingClick {
  id: string;
  activityId: string;
  parentId: string | null;
  createdAt: string;
}

export interface Report {
  id: string;
  activityId: string;
  reporterEmail: string | null;
  reason: string;
  details: string;
  status: "open" | "resolved";
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  name:
    | "activity_view"
    | "activity_search"
    | "filter_applied"
    | "activity_saved"
    | "booking_clicked"
    | "parent_signup"
    | "vendor_signup"
    | "activity_created"
    | "activity_submitted"
    | "activity_approved"
    | "subscription_started"
    | "ai_query"
    | "ai_recommendation_clicked";
  properties: Record<string, unknown>;
  createdAt: string;
}

export interface SearchFilters {
  suburb?: string;
  radiusKm?: number;
  ageBand?: AgeBand;
  dateMode?: "today" | "tomorrow" | "weekend" | "holidays" | "custom";
  startDate?: string;
  endDate?: string;
  budget?: BudgetKey;
  categories?: CategoryKey[];
  environment?: Environment;
  query?: string;
  sort?: "relevance" | "distance" | "price-low" | "price-high" | "soonest";
  page?: number;
  pageSize?: number;
}

export interface SearchResult {
  items: ActivityWithVendor[];
  total: number;
  page: number;
  pageSize: number;
}
