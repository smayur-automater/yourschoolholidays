"use server";

import { getCurrentUser } from "@/lib/server/auth";
import { toggleSaved } from "@/lib/data/favourites";
import { track } from "@/lib/data/analytics";

export async function toggleSavedAction(activityId: string): Promise<{ saved?: boolean; error?: "login_required" | "forbidden" }> {
  const user = await getCurrentUser();
  if (!user) return { error: "login_required" };
  if (user.role !== "parent") return { error: "forbidden" };

  const saved = await toggleSaved(user.id, activityId);
  if (saved) await track("activity_saved", { activityId }, user.id);
  return { saved };
}
