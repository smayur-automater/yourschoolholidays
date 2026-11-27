"use server";

import { getCurrentUser } from "@/lib/server/auth";
import { recordBookingClick } from "@/lib/data/analytics";

export async function recordBookingClickAction(activityId: string) {
  const user = await getCurrentUser();
  await recordBookingClick(activityId, user?.role === "parent" ? user.id : null);
  return { ok: true };
}
