import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";
import { resolveLocationQuery } from "@/lib/data/geo";
import { distanceKm, slugify } from "@/lib/utils";
import { AGE_BANDS, BUDGETS, daysFromNow, SCHOOL_HOLIDAYS_START, SCHOOL_HOLIDAYS_END, WEEKEND_START_OFFSET, WEEKEND_END_OFFSET } from "@/lib/constants";
import type { Activity, ActivityWithVendor, SearchFilters, SearchResult, Vendor } from "@/lib/types/domain";

/**
 * Reads/writes the local dev store today. This is the single seam to swap
 * for real Supabase queries once a project is connected — every call site
 * (pages, server actions) keeps the same signature.
 */

function toVendorSummary(vendor: Vendor): ActivityWithVendor["vendor"] {
  return { id: vendor.id, name: vendor.name, slug: vendor.slug, verified: vendor.verified, logoUrl: vendor.logoUrl };
}

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart <= bEnd && bStart <= aEnd;
}

function resolveDateWindow(filters: SearchFilters): [string, string] | null {
  switch (filters.dateMode) {
    case "today":
      return [daysFromNow(0), daysFromNow(0)];
    case "tomorrow":
      return [daysFromNow(1), daysFromNow(1)];
    case "weekend":
      return [daysFromNow(WEEKEND_START_OFFSET), daysFromNow(WEEKEND_END_OFFSET)];
    case "holidays":
      return [SCHOOL_HOLIDAYS_START, SCHOOL_HOLIDAYS_END];
    case "custom":
      if (filters.startDate && filters.endDate) return [filters.startDate, filters.endDate];
      return null;
    default:
      return null;
  }
}

export async function searchActivities(filters: SearchFilters): Promise<SearchResult> {
  const store = db();
  const vendorsById = new Map(store.vendors.map((v) => [v.id, v]));
  const origin = resolveLocationQuery(filters.suburb);
  const dateWindow = resolveDateWindow(filters);
  const budget = filters.budget ? BUDGETS.find((b) => b.key === filters.budget) : undefined;
  const ageBand = filters.ageBand ? AGE_BANDS.find((b) => b.key === filters.ageBand) : undefined;
  const radiusKm = filters.radiusKm ?? 20;
  const query = filters.query?.trim().toLowerCase();

  let items: ActivityWithVendor[] = store.activities
    .filter((a) => a.status === "approved")
    .filter((a) => {
      if (ageBand && (a.ageMax < ageBand.min || a.ageMin > ageBand.max)) return false;
      if (filters.environment && a.environment !== "both" && a.environment !== filters.environment) return false;
      if (filters.categories?.length && !a.categories.some((c) => filters.categories!.includes(c))) return false;
      if (budget && budget.key !== "any") {
        if (a.priceType === "paid" && (a.priceFrom ?? Infinity) > budget.max) return false;
      }
      if (dateWindow && !a.dateRanges.some((r) => overlaps(r.startDate, r.endDate, dateWindow[0], dateWindow[1]))) {
        return false;
      }
      if (query) {
        const haystack = `${a.title} ${a.summary} ${a.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (origin && distanceKm(origin, a.location) > radiusKm) return false;
      return true;
    })
    .map((a) => {
      const vendor = vendorsById.get(a.vendorId);
      return {
        ...a,
        vendor: vendor ? toVendorSummary(vendor) : { id: a.vendorId, name: "Unknown", slug: "", verified: false, logoUrl: null },
        distanceKm: origin ? Math.round(distanceKm(origin, a.location) * 10) / 10 : undefined,
      };
    });

  const sort = filters.sort ?? "relevance";
  items = items.sort((a, b) => {
    switch (sort) {
      case "distance":
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      case "price-low":
        return (a.priceFrom ?? 0) - (b.priceFrom ?? 0);
      case "price-high":
        return (b.priceFrom ?? 0) - (a.priceFrom ?? 0);
      case "soonest":
        return a.dateRanges[0].startDate.localeCompare(b.dateRanges[0].startDate);
      default:
        return Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt);
    }
  });

  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 12;
  const total = items.length;
  const start = (page - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);

  return { items: pageItems, total, page, pageSize };
}

export async function getActivityBySlug(citySlug: string, slug: string): Promise<ActivityWithVendor | null> {
  const store = db();
  const activity = store.activities.find((a) => a.citySlug === citySlug && a.slug === slug && a.status === "approved");
  if (!activity) return null;
  const vendor = store.vendors.find((v) => v.id === activity.vendorId);
  return { ...activity, vendor: vendor ? toVendorSummary(vendor) : { id: activity.vendorId, name: "Unknown", slug: "", verified: false, logoUrl: null } };
}

export async function getActivityById(id: string): Promise<Activity | null> {
  return db().activities.find((a) => a.id === id) ?? null;
}

export async function getSimilarActivities(activity: Activity, limit = 3): Promise<ActivityWithVendor[]> {
  const store = db();
  const vendorsById = new Map(store.vendors.map((v) => [v.id, v]));
  return store.activities
    .filter((a) => a.id !== activity.id && a.status === "approved" && a.categories.some((c) => activity.categories.includes(c)))
    .slice(0, limit)
    .map((a) => {
      const vendor = vendorsById.get(a.vendorId);
      return { ...a, vendor: vendor ? toVendorSummary(vendor) : { id: a.vendorId, name: "Unknown", slug: "", verified: false, logoUrl: null } };
    });
}

export async function getFeaturedActivities(citySlug?: string, limit = 8): Promise<ActivityWithVendor[]> {
  const store = db();
  const vendorsById = new Map(store.vendors.map((v) => [v.id, v]));
  return store.activities
    .filter((a) => a.status === "approved" && a.featured && (!citySlug || a.citySlug === citySlug))
    .slice(0, limit)
    .map((a) => {
      const vendor = vendorsById.get(a.vendorId);
      return { ...a, vendor: vendor ? toVendorSummary(vendor) : { id: a.vendorId, name: "Unknown", slug: "", verified: false, logoUrl: null } };
    });
}

// ───────────────────────────── vendor-owned CRUD ─────────────────────────────

export interface ActivityInput {
  title: string;
  summary: string;
  description: string;
  whatToExpect: string[];
  parentNotes: string[];
  categories: Activity["categories"];
  ageMin: number;
  ageMax: number;
  environment: Activity["environment"];
  priceType: Activity["priceType"];
  priceFrom: number | null;
  priceTo: number | null;
  durationMinutes: number | null;
  dateRanges: Activity["dateRanges"];
  images: { url: string; alt: string }[];
  bookingUrl: string;
  accessibilityInfo: string | null;
  cancellationInfo: string | null;
}

function assertVendorOwnership(vendorId: string, ownerUserId: string) {
  const vendor = db().vendors.find((v) => v.id === vendorId);
  if (!vendor || vendor.ownerUserId !== ownerUserId) {
    throw new Error("You do not have permission to manage this vendor's activities.");
  }
  return vendor;
}

export async function getPublicVendorActivities(vendorId: string): Promise<Activity[]> {
  return db().activities.filter((a) => a.vendorId === vendorId && a.status === "approved");
}

export async function listVendorActivities(vendorId: string): Promise<Activity[]> {
  return db().activities.filter((a) => a.vendorId === vendorId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createActivity(vendorId: string, ownerUserId: string, input: ActivityInput): Promise<Activity> {
  const vendor = assertVendorOwnership(vendorId, ownerUserId);
  const now = new Date().toISOString();
  const activity: Activity = {
    id: nanoid(),
    vendorId,
    title: input.title,
    slug: slugify(input.title),
    citySlug: vendor.location.city.toLowerCase(),
    summary: input.summary,
    description: input.description,
    whatToExpect: input.whatToExpect,
    parentNotes: input.parentNotes,
    categories: input.categories,
    ageMin: input.ageMin,
    ageMax: input.ageMax,
    environment: input.environment,
    priceType: input.priceType,
    priceFrom: input.priceType === "free" ? null : input.priceFrom,
    priceTo: input.priceType === "free" ? null : input.priceTo,
    currency: "AUD",
    durationMinutes: input.durationMinutes,
    location: vendor.location,
    dateRanges: input.dateRanges,
    images: input.images.map((img, i) => ({ id: nanoid(), url: img.url, alt: img.alt, sortOrder: i })),
    bookingUrl: input.bookingUrl,
    accessibilityInfo: input.accessibilityInfo,
    cancellationInfo: input.cancellationInfo,
    // Mirrors the Supabase trigger in 0002_rls.sql: vendors can only ever
    // create draft/pending activities — approval is admin-only.
    status: "draft",
    featured: false,
    createdAt: now,
    updatedAt: now,
  };
  db().activities.push(activity);
  saveDb();
  return activity;
}

export async function updateActivity(activityId: string, ownerUserId: string, input: Partial<ActivityInput>): Promise<Activity> {
  const store = db();
  const activity = store.activities.find((a) => a.id === activityId);
  if (!activity) throw new Error("Activity not found.");
  assertVendorOwnership(activity.vendorId, ownerUserId);

  Object.assign(activity, {
    ...input,
    priceFrom: input.priceType === "free" ? null : input.priceFrom ?? activity.priceFrom,
    priceTo: input.priceType === "free" ? null : input.priceTo ?? activity.priceTo,
    images: input.images ? input.images.map((img, i) => ({ id: nanoid(), url: img.url, alt: img.alt, sortOrder: i })) : activity.images,
    updatedAt: new Date().toISOString(),
  });
  saveDb();
  return activity;
}

export async function setActivityStatus(activityId: string, ownerUserId: string, status: "draft" | "pending"): Promise<Activity> {
  const activity = db().activities.find((a) => a.id === activityId);
  if (!activity) throw new Error("Activity not found.");
  assertVendorOwnership(activity.vendorId, ownerUserId);
  activity.status = status;
  activity.updatedAt = new Date().toISOString();
  saveDb();
  return activity;
}

export async function deleteActivity(activityId: string, ownerUserId: string): Promise<void> {
  const store = db();
  const activity = store.activities.find((a) => a.id === activityId);
  if (!activity) return;
  assertVendorOwnership(activity.vendorId, ownerUserId);
  store.activities = store.activities.filter((a) => a.id !== activityId);
  saveDb();
}
