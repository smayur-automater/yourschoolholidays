import { buildVendors } from "@/lib/data/seed/vendors";
import { buildActivities } from "@/lib/data/seed/activities";

/**
 * Demo/seed dataset used by the local dev data provider (see
 * src/lib/data/getRepo.ts) and as the reference dataset for
 * supabase/seed.sql. Clearly marked as demo data — see README.md.
 */
export const DEMO_VENDOR_OWNER_PREFIX = "demo-vendor-owner-";

export const SEED_VENDORS = buildVendors((i) => `${DEMO_VENDOR_OWNER_PREFIX}${i}`);
export const SEED_ACTIVITIES = buildActivities(SEED_VENDORS);
