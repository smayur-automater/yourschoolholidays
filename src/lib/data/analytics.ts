import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";
import type { AnalyticsEvent } from "@/lib/types/domain";

/**
 * Minimal analytics sink. We only ever store the event name, a small
 * properties bag and an optional user id — never raw personal data (see
 * CLAUDE product rules, section 32).
 */
export async function track(name: AnalyticsEvent["name"], properties: Record<string, unknown> = {}, userId?: string) {
  const store = db();
  store.analyticsEvents.push({ id: nanoid(), name, properties, createdAt: new Date().toISOString() });
  if (store.analyticsEvents.length > 5000) store.analyticsEvents = store.analyticsEvents.slice(-5000);
  saveDb();
  void userId;
}

export interface ActivityMetrics {
  views: number;
  saves: number;
  bookingClicks: number;
}

export async function getActivityMetrics(activityIds: string[]): Promise<Record<string, ActivityMetrics>> {
  const store = db();
  const idSet = new Set(activityIds);
  const result: Record<string, ActivityMetrics> = {};
  for (const id of activityIds) result[id] = { views: 0, saves: 0, bookingClicks: 0 };

  for (const event of store.analyticsEvents) {
    const activityId = (event.properties as { activityId?: string }).activityId;
    if (!activityId || !idSet.has(activityId)) continue;
    if (event.name === "activity_view") result[activityId].views += 1;
    if (event.name === "activity_saved") result[activityId].saves += 1;
    if (event.name === "booking_clicked") result[activityId].bookingClicks += 1;
  }
  return result;
}

export async function recordBookingClick(activityId: string, parentId: string | null) {
  const store = db();
  store.bookingClicks.push({ id: nanoid(), activityId, parentId, createdAt: new Date().toISOString() });
  saveDb();
  await track("booking_clicked", { activityId }, parentId ?? undefined);
}
