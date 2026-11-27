import type { Metadata } from "next";
import { searchActivities } from "@/lib/data/activities";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { EmptyState } from "@/components/ui/States";
import { ButtonLink } from "@/components/ui/Button";
import { CITIES, CATEGORY_MAP } from "@/lib/constants";
import type { CategoryKey } from "@/lib/types/domain";

export function categoryLandingMetadata(citySlug: string, categoryKey: CategoryKey): Metadata {
  const city = CITIES.find((c) => c.slug === citySlug);
  const category = CATEGORY_MAP.get(categoryKey);
  const title = `${category?.label} activities in ${city?.label ?? citySlug} for kids`;
  const description = `Browse ${category?.label.toLowerCase()} school holiday activities for kids in ${city?.label ?? citySlug} — free and paid, updated regularly.`;
  return {
    title,
    description,
    alternates: { canonical: `/activities/${citySlug}/${categoryKey}` },
  };
}

export async function CategoryLanding({ citySlug, categoryKey }: { citySlug: string; categoryKey: CategoryKey }) {
  const city = CITIES.find((c) => c.slug === citySlug);
  const category = CATEGORY_MAP.get(categoryKey);
  const result = await searchActivities({ categories: [categoryKey], pageSize: 24 });
  const items = result.items.filter((a) => a.citySlug === citySlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
        {category?.emoji} {category?.label} activities in {city?.label ?? citySlug}
      </h1>
      <p className="mt-1 text-sm text-ink-500">{items.length} activities found</p>

      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState
            title={`No ${category?.label.toLowerCase()} activities in ${city?.label} right now`}
            description="Try exploring all categories or another city."
            actions={
              <ButtonLink href="/explore" size="sm">
                Explore all activities
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
