import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";
import type { ActivityWithVendor } from "@/lib/types/domain";

export async function isSaved(parentId: string, activityId: string): Promise<boolean> {
  return db().savedActivities.some((s) => s.parentId === parentId && s.activityId === activityId);
}

export async function toggleSaved(parentId: string, activityId: string): Promise<boolean> {
  const store = db();
  const existing = store.savedActivities.find((s) => s.parentId === parentId && s.activityId === activityId);
  if (existing) {
    store.savedActivities = store.savedActivities.filter((s) => s !== existing);
    saveDb();
    return false;
  }
  store.savedActivities.push({ id: nanoid(), parentId, activityId, createdAt: new Date().toISOString() });
  saveDb();
  return true;
}

export async function listSavedActivities(parentId: string): Promise<ActivityWithVendor[]> {
  const store = db();
  const savedIds = new Set(store.savedActivities.filter((s) => s.parentId === parentId).map((s) => s.activityId));
  const vendorsById = new Map(store.vendors.map((v) => [v.id, v]));
  return store.activities
    .filter((a) => savedIds.has(a.id))
    .map((a) => {
      const vendor = vendorsById.get(a.vendorId);
      return { ...a, vendor: vendor ? { id: vendor.id, name: vendor.name, slug: vendor.slug, verified: vendor.verified, logoUrl: vendor.logoUrl } : { id: a.vendorId, name: "Unknown", slug: "", verified: false, logoUrl: null } };
    });
}
