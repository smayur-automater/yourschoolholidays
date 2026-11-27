import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { listSavedActivities } from "@/lib/data/favourites";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { EmptyState } from "@/components/ui/States";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Saved activities" };

export default async function SavedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/saved");
  if (user.role !== "parent") redirect("/");

  const saved = await listSavedActivities(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">Saved activities</h1>
      <p className="mt-1 text-sm text-ink-500">Everything you&apos;ve hearted, in one place.</p>

      <div className="mt-6">
        {saved.length === 0 ? (
          <EmptyState
            icon="♡"
            title="Nothing saved yet"
            description="Tap the heart on any activity to keep track of it here."
            actions={
              <ButtonLink href="/explore" size="sm">
                Explore activities
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {saved.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} saved />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
