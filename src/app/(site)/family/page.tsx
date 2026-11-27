import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { listChildren, getParentPreferences } from "@/lib/data/family";
import { AddChildForm } from "./AddChildForm";
import { PreferencesForm } from "./PreferencesForm";
import { removeChildAction } from "./actions";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "My Family" };

export default async function FamilyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/family");
  if (user.role !== "parent") redirect("/");

  const [children, prefs] = await Promise.all([listChildren(user.id), getParentPreferences(user.id)]);
  const currentYear = new Date().getFullYear();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">My Family</h1>
      <p className="mt-1 text-sm text-ink-500">Keep your children and preferences up to date for better recommendations.</p>

      <section className="mt-8 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900">Children</h2>
        <ul className="mt-4 space-y-3">
          {children.map((child) => (
            <li key={child.id} className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar name={child.name} size={36} />
                <div>
                  <p className="font-medium text-ink-900">{child.name}</p>
                  <p className="text-xs text-ink-500">{currentYear - child.birthYear} years old</p>
                </div>
              </div>
              <form action={removeChildAction}>
                <input type="hidden" name="childId" value={child.id} />
                <Button type="submit" variant="ghost" size="sm">
                  Remove
                </Button>
              </form>
            </li>
          ))}
          {children.length === 0 && <p className="text-sm text-ink-500">No children added yet.</p>}
        </ul>
        <div className="mt-4">
          <AddChildForm />
        </div>
      </section>

      <section className="mt-6 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900">Preferences</h2>
        <div className="mt-4">
          <PreferencesForm initialBudget={prefs?.budget ?? "any"} initialInterests={prefs?.interests ?? []} />
        </div>
      </section>
    </div>
  );
}
