import "server-only";
import fs from "node:fs";
import path from "node:path";
import type {
  Activity,
  AppUser,
  Child,
  ParentPreferences,
  Report,
  SavedActivity,
  Vendor,
  BookingClick,
  AnalyticsEvent,
} from "@/lib/types/domain";
import { SEED_ACTIVITIES, SEED_VENDORS } from "@/lib/data/seed";

interface StoredUser extends AppUser {
  passwordHash: string;
}

export interface DbShape {
  users: StoredUser[];
  children: Child[];
  parentPreferences: ParentPreferences[];
  vendors: Vendor[];
  activities: Activity[];
  savedActivities: SavedActivity[];
  bookingClicks: BookingClick[];
  reports: Report[];
  analyticsEvents: AnalyticsEvent[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "dev-db.json");

function seedDb(): DbShape {
  return {
    users: [],
    children: [],
    parentPreferences: [],
    vendors: SEED_VENDORS,
    activities: SEED_ACTIVITIES,
    savedActivities: [],
    bookingClicks: [],
    reports: [],
    analyticsEvents: [],
  };
}

function load(): DbShape {
  try {
    if (!fs.existsSync(DATA_FILE)) return seedDb();
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as DbShape;
    // Merge in freshly-generated seed activities/vendors so demo data stays
    // in sync when the app restarts, without wiping real user-created rows.
    const seedVendorIds = new Set(SEED_VENDORS.map((v) => v.id));
    const seedActivityIds = new Set(SEED_ACTIVITIES.map((a) => a.id));
    return {
      ...parsed,
      vendors: [...SEED_VENDORS, ...parsed.vendors.filter((v) => !seedVendorIds.has(v.id))],
      activities: [...SEED_ACTIVITIES, ...parsed.activities.filter((a) => !seedActivityIds.has(a.id))],
    };
  } catch {
    return seedDb();
  }
}

let cache: DbShape | null = null;

function persist() {
  if (!cache) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(cache, null, 2));
}

/** Simple read/write accessor for the dev JSON store. Not for production use. */
export function db(): DbShape {
  if (!cache) cache = load();
  return cache;
}

export function saveDb() {
  persist();
}

export type { StoredUser };
