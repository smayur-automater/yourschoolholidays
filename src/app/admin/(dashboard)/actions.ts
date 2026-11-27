"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/server/auth";
import { approveActivity, rejectActivity, approveVendor, suspendVendor } from "@/lib/data/admin";
import { resolveReport } from "@/lib/data/reports";
import { track } from "@/lib/data/analytics";

export async function approveActivityAction(formData: FormData) {
  const admin = await requireUser("admin");
  const activityId = String(formData.get("activityId") || "");
  await approveActivity(activityId);
  await track("activity_approved", { activityId }, admin.id);
  revalidatePath("/admin/activities");
  revalidatePath("/admin");
}

export async function rejectActivityAction(formData: FormData) {
  await requireUser("admin");
  const activityId = String(formData.get("activityId") || "");
  await rejectActivity(activityId);
  revalidatePath("/admin/activities");
  revalidatePath("/admin");
}

export async function approveVendorAction(formData: FormData) {
  await requireUser("admin");
  const vendorId = String(formData.get("vendorId") || "");
  await approveVendor(vendorId);
  revalidatePath("/admin/vendors");
  revalidatePath("/admin");
}

export async function suspendVendorAction(formData: FormData) {
  await requireUser("admin");
  const vendorId = String(formData.get("vendorId") || "");
  await suspendVendor(vendorId);
  revalidatePath("/admin/vendors");
}

export async function resolveReportAction(formData: FormData) {
  await requireUser("admin");
  const reportId = String(formData.get("reportId") || "");
  await resolveReport(reportId);
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
}
