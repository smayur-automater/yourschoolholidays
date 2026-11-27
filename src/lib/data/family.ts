import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";
import type { BudgetKey, Child, InterestKey, ParentPreferences } from "@/lib/types/domain";

export async function listChildren(parentId: string): Promise<Child[]> {
  return db().children.filter((c) => c.parentId === parentId);
}

export async function addChild(parentId: string, input: { name: string; birthYear: number; interests: InterestKey[] }): Promise<Child> {
  const child: Child = { id: nanoid(), parentId, name: input.name, birthYear: input.birthYear, interests: input.interests };
  db().children.push(child);
  saveDb();
  return child;
}

export async function updateChild(childId: string, parentId: string, input: Partial<Pick<Child, "name" | "birthYear" | "interests">>): Promise<Child> {
  const child = db().children.find((c) => c.id === childId && c.parentId === parentId);
  if (!child) throw new Error("Child not found.");
  Object.assign(child, input);
  saveDb();
  return child;
}

export async function deleteChild(childId: string, parentId: string): Promise<void> {
  const store = db();
  store.children = store.children.filter((c) => !(c.id === childId && c.parentId === parentId));
  saveDb();
}

export async function getParentPreferences(parentId: string): Promise<ParentPreferences | null> {
  return db().parentPreferences.find((p) => p.parentId === parentId) ?? null;
}

export async function saveParentPreferences(
  parentId: string,
  input: { homeSuburb?: string; homePostcode?: string; homeCity?: string; homeState?: string; budget: BudgetKey; interests: InterestKey[] }
): Promise<ParentPreferences> {
  const store = db();
  let prefs = store.parentPreferences.find((p) => p.parentId === parentId);
  const homeLocation =
    input.homeSuburb && input.homeCity
      ? { suburb: input.homeSuburb, postcode: input.homePostcode ?? "", city: input.homeCity, state: input.homeState ?? "" }
      : null;
  if (!prefs) {
    prefs = { parentId, homeLocation, budget: input.budget, interests: input.interests, updatedAt: new Date().toISOString() };
    store.parentPreferences.push(prefs);
  } else {
    prefs.homeLocation = homeLocation;
    prefs.budget = input.budget;
    prefs.interests = input.interests;
    prefs.updatedAt = new Date().toISOString();
  }
  saveDb();
  return prefs;
}
