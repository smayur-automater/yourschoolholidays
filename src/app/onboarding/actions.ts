"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/server/auth";
import { addChild, saveParentPreferences } from "@/lib/data/family";
import type { BudgetKey, InterestKey } from "@/lib/types/domain";

export interface ActionState {
  error?: string;
}

interface ChildDraft {
  name: string;
  birthYear: number;
}

export async function completeOnboardingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("parent");

  const suburb = String(formData.get("suburb") || "");
  const postcode = String(formData.get("postcode") || "");
  const city = String(formData.get("city") || "");
  const state = String(formData.get("state") || "");
  const budget = String(formData.get("budget") || "any") as BudgetKey;
  const interests = formData.getAll("interests").map(String) as InterestKey[];
  const childrenJson = String(formData.get("childrenJson") || "[]");

  let children: ChildDraft[] = [];
  try {
    children = JSON.parse(childrenJson);
  } catch {
    children = [];
  }

  for (const child of children) {
    if (child.name && child.birthYear) {
      await addChild(user.id, { name: child.name, birthYear: child.birthYear, interests: [] });
    }
  }

  await saveParentPreferences(user.id, {
    homeSuburb: suburb || undefined,
    homePostcode: postcode || undefined,
    homeCity: city || undefined,
    homeState: state || undefined,
    budget,
    interests,
  });

  redirect("/explore?onboarded=1");
}
