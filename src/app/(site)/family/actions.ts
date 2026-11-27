"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/server/auth";
import { addChild, deleteChild, saveParentPreferences, getParentPreferences } from "@/lib/data/family";
import type { BudgetKey, InterestKey } from "@/lib/types/domain";

export interface ActionState {
  error?: string;
}

export async function addChildAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("parent");
  const name = String(formData.get("name") || "").trim();
  const birthYear = Number(formData.get("birthYear"));
  if (!name || !birthYear) return { error: "Please enter a name and age." };

  await addChild(user.id, { name, birthYear, interests: [] });
  revalidatePath("/family");
  return {};
}

export async function removeChildAction(formData: FormData) {
  const user = await requireUser("parent");
  const childId = String(formData.get("childId") || "");
  await deleteChild(childId, user.id);
  revalidatePath("/family");
}

export async function savePreferencesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("parent");
  const budget = String(formData.get("budget") || "any") as BudgetKey;
  const interests = formData.getAll("interests").map(String) as InterestKey[];
  const existing = await getParentPreferences(user.id);

  await saveParentPreferences(user.id, {
    homeSuburb: existing?.homeLocation?.suburb,
    homePostcode: existing?.homeLocation?.postcode,
    homeCity: existing?.homeLocation?.city,
    homeState: existing?.homeLocation?.state,
    budget,
    interests,
  });
  revalidatePath("/family");
  return {};
}
