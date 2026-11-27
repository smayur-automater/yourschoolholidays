import "server-only";
import { db, saveDb } from "@/lib/server/jsonStore";
import type { Activity, AppUser, Vendor } from "@/lib/types/domain";

export async function listAllUsers(): Promise<AppUser[]> {
  return db().users.map(({ passwordHash, ...user }) => {
    void passwordHash;
    return user;
  });
}

export async function listPendingActivities(): Promise<(Activity & { vendorName: string })[]> {
  return listActivitiesForAdmin("pending");
}

export async function listActivitiesForAdmin(status?: Activity["status"]): Promise<(Activity & { vendorName: string })[]> {
  const store = db();
  const vendorsById = new Map(store.vendors.map((v) => [v.id, v]));
  return store.activities
    .filter((a) => !status || a.status === status)
    .map((a) => ({ ...a, vendorName: vendorsById.get(a.vendorId)?.name ?? "Unknown vendor" }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function approveActivity(activityId: string): Promise<void> {
  const activity = db().activities.find((a) => a.id === activityId);
  if (!activity) throw new Error("Activity not found.");
  activity.status = "approved";
  activity.updatedAt = new Date().toISOString();
  saveDb();
}

export async function rejectActivity(activityId: string): Promise<void> {
  const activity = db().activities.find((a) => a.id === activityId);
  if (!activity) throw new Error("Activity not found.");
  activity.status = "rejected";
  activity.updatedAt = new Date().toISOString();
  saveDb();
}

export async function listPendingVendors(): Promise<Vendor[]> {
  return db().vendors.filter((v) => v.status === "pending");
}

export async function listAllVendors(): Promise<Vendor[]> {
  return db().vendors;
}

export async function approveVendor(vendorId: string): Promise<void> {
  const vendor = db().vendors.find((v) => v.id === vendorId);
  if (!vendor) throw new Error("Vendor not found.");
  vendor.status = "approved";
  vendor.verified = true;
  saveDb();
}

export async function suspendVendor(vendorId: string): Promise<void> {
  const vendor = db().vendors.find((v) => v.id === vendorId);
  if (!vendor) throw new Error("Vendor not found.");
  vendor.status = "suspended";
  saveDb();
}

export async function getPopularBreakdowns() {
  const store = db();
  const approved = store.activities.filter((a) => a.status === "approved");

  const categoryCounts = new Map<string, number>();
  const suburbCounts = new Map<string, number>();
  for (const a of approved) {
    for (const c of a.categories) categoryCounts.set(c, (categoryCounts.get(c) ?? 0) + 1);
    suburbCounts.set(a.location.suburb, (suburbCounts.get(a.location.suburb) ?? 0) + 1);
  }

  return {
    categories: [...categoryCounts.entries()].sort((a, b) => b[1] - a[1]).map(([key, count]) => ({ key, count })),
    suburbs: [...suburbCounts.entries()].sort((a, b) => b[1] - a[1]).map(([suburb, count]) => ({ suburb, count })),
  };
}

export async function getAdminStats() {
  const store = db();
  return {
    totalUsers: store.users.length,
    totalVendors: store.vendors.length,
    approvedVendors: store.vendors.filter((v) => v.status === "approved").length,
    pendingVendors: store.vendors.filter((v) => v.status === "pending").length,
    totalActivities: store.activities.length,
    approvedActivities: store.activities.filter((a) => a.status === "approved").length,
    pendingActivities: store.activities.filter((a) => a.status === "pending").length,
    freeActivities: store.activities.filter((a) => a.priceType === "free").length,
    totalSaves: store.savedActivities.length,
    totalBookingClicks: store.bookingClicks.length,
    openReports: store.reports.filter((r) => r.status === "open").length,
  };
}
