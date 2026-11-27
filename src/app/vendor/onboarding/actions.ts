"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/server/auth";
import { createVendor } from "@/lib/data/vendors";

export interface ActionState {
  error?: string;
}

export async function createVendorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("vendor");
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const website = String(formData.get("website") || "").trim();
  const citySlug = String(formData.get("citySlug") || "sydney") as "sydney" | "melbourne" | "brisbane";
  const suburb = String(formData.get("suburb") || "");

  if (!name || !description || !suburb) {
    return { error: "Please fill in your business name, suburb and a short description." };
  }

  try {
    await createVendor(user.id, { name, description, website: website || null, citySlug, suburb });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Something went wrong." };
  }
  redirect("/vendor/dashboard");
}
