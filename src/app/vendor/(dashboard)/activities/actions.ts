"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { createActivity, updateActivity, deleteActivity, setActivityStatus, type ActivityInput } from "@/lib/data/activities";
import { track } from "@/lib/data/analytics";
import type { ActivityDateRange, CategoryKey, Environment, PriceType } from "@/lib/types/domain";

export interface ActivityFormState {
  error?: string;
}

function parseActivityInput(formData: FormData): ActivityInput {
  const images = JSON.parse(String(formData.get("imagesJson") || "[]")) as { url: string; alt: string }[];
  const dateRanges = JSON.parse(String(formData.get("dateRangesJson") || "[]")) as ActivityDateRange[];
  const categories = formData.getAll("categories").map(String) as CategoryKey[];
  const priceType = String(formData.get("priceType") || "free") as PriceType;

  return {
    title: String(formData.get("title") || "").trim(),
    summary: String(formData.get("summary") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    whatToExpect: String(formData.get("whatToExpect") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    parentNotes: String(formData.get("parentNotes") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    categories,
    ageMin: Number(formData.get("ageMin") || 0),
    ageMax: Number(formData.get("ageMax") || 17),
    environment: String(formData.get("environment") || "both") as Environment,
    priceType,
    priceFrom: priceType === "free" ? null : Number(formData.get("priceFrom") || 0),
    priceTo: priceType === "free" ? null : Number(formData.get("priceTo") || formData.get("priceFrom") || 0),
    durationMinutes: formData.get("durationMinutes") ? Number(formData.get("durationMinutes")) : null,
    dateRanges: dateRanges.length ? dateRanges : [{ startDate: new Date().toISOString().slice(0, 10), endDate: new Date().toISOString().slice(0, 10) }],
    images,
    bookingUrl: String(formData.get("bookingUrl") || "").trim(),
    accessibilityInfo: String(formData.get("accessibilityInfo") || "").trim() || null,
    cancellationInfo: String(formData.get("cancellationInfo") || "").trim() || null,
  };
}

export async function createActivityAction(_prev: ActivityFormState, formData: FormData): Promise<ActivityFormState> {
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return { error: "Create your business profile first." };

  const input = parseActivityInput(formData);
  if (!input.title || !input.summary || !input.bookingUrl) {
    return { error: "Please fill in the title, summary and booking link." };
  }

  const activity = await createActivity(vendor.id, user.id, input);
  const submit = formData.get("intent") === "submit";
  if (submit) {
    await setActivityStatus(activity.id, user.id, "pending");
    await track("activity_submitted", { activityId: activity.id }, user.id);
  } else {
    await track("activity_created", { activityId: activity.id }, user.id);
  }
  redirect("/vendor/activities");
}

export async function updateActivityAction(_prev: ActivityFormState, formData: FormData): Promise<ActivityFormState> {
  const user = await requireUser("vendor");
  const activityId = String(formData.get("activityId") || "");
  const input = parseActivityInput(formData);
  if (!input.title || !input.summary || !input.bookingUrl) {
    return { error: "Please fill in the title, summary and booking link." };
  }

  try {
    await updateActivity(activityId, user.id, input);
    if (formData.get("intent") === "submit") {
      await setActivityStatus(activityId, user.id, "pending");
      await track("activity_submitted", { activityId }, user.id);
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not update activity." };
  }
  redirect("/vendor/activities");
}

export async function deleteActivityAction(formData: FormData) {
  const user = await requireUser("vendor");
  const activityId = String(formData.get("activityId") || "");
  await deleteActivity(activityId, user.id);
  revalidatePath("/vendor/activities");
}

export async function withdrawActivityAction(formData: FormData) {
  const user = await requireUser("vendor");
  const activityId = String(formData.get("activityId") || "");
  await setActivityStatus(activityId, user.id, "draft");
  revalidatePath("/vendor/activities");
}
