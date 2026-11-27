"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner, updateVendorProfile } from "@/lib/data/vendors";

export interface ActionState {
  error?: string;
  success?: boolean;
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return { error: "No business profile found." };

  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const website = String(formData.get("website") || "").trim();

  if (!name || !description) return { error: "Name and description are required." };

  await updateVendorProfile(vendor.id, user.id, { name, description, website: website || null });
  revalidatePath("/vendor/profile");
  return { success: true };
}
