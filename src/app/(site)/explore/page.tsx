import type { Metadata } from "next";
import Link from "next/link";
import { searchActivities } from "@/lib/data/activities";
import { listSavedActivities } from "@/lib/data/favourites";
import { getCurrentUser } from "@/lib/server/auth";
import { track } from "@/lib/data/analytics";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { ExploreControls } from "@/components/activity/ExploreControls";
import { EmptyState } from "@/components/ui/States";
import { Pagination } from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";
import type { AgeBand, BudgetKey, CategoryKey, Environment, SearchFilters } from "@/lib/types/domain";

export const metadata: Metadata = {
  title: "Explore activities",
  description: "Search and filter free and paid school holiday activities near you.",
};

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

function parseFilters(sp: Record<string, string | undefined>): SearchFilters {
  return {
    suburb: sp.suburb,
    ageBand: sp.ageBand as AgeBand | undefined,
    dateMode: sp.dateMode as SearchFilters["dateMode"],
    startDate: sp.startDate,
    endDate: sp.endDate,
    budget: sp.budget as BudgetKey | undefined,
    categories: sp.categories ? (sp.categories.split(",").filter(Boolean) as CategoryKey[]) : undefined,
    environment: sp.environment as Environment | undefined,
    query: sp.query,
    sort: (sp.sort as SearchFilters["sort"]) || "relevance",
    page: sp.page ? Number(sp.page) : 1,
    pageSize: 12,
  };
}

export default async function ExplorePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const [result, user] = await Promise.all([searchActivities(filters), getCurrentUser()]);

  await track("activity_search", { filters });

  const savedIds = new Set(
    user?.role === "parent" ? (await listSavedActivities(user.id)).map((a) => a.id) : []
  );

  const activeCount = [filters.ageBand, filters.dateMode, filters.budget, filters.environment, filters.categories?.length].filter(Boolean).length;
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  const paramsForPage = new URLSearchParams(sp as Record<string, string>);
  function buildHref(page: number) {
    const p = new URLSearchParams(paramsForPage);
    p.set("page", String(page));
    return `/explore?${p.toString()}`;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">Explore activities</h1>
          <p className="mt-1 text-sm text-ink-500">{result.total} activities found</p>
        </div>
        <ButtonLink href={`/map?${paramsForPage.toString()}`} variant="outline" size="sm">
          🗺 View on map
        </ButtonLink>
      </div>

      <ExploreControls activeCount={activeCount} />

      <div className="mt-6">
        {result.items.length === 0 ? (
          <EmptyState
            icon="🔍"
            title="No activities found nearby"
            description="Try expanding your search radius, removing a filter, or checking free activities only."
            actions={
              <>
                <ButtonLink href="/explore" variant="outline" size="sm">
                  Clear filters
                </ButtonLink>
                <ButtonLink href="/explore?budget=free" variant="subtle" size="sm">
                  Show free activities
                </ButtonLink>
              </>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} saved={savedIds.has(activity.id)} />
            ))}
          </div>
        )}
      </div>

      <Pagination page={result.page} totalPages={totalPages} buildHref={buildHref} />

      <p className="mt-10 text-center text-xs text-ink-400">
        Can&apos;t find what you&apos;re after? Try our{" "}
        <Link href="/explore?dateMode=holidays" className="font-medium text-brand-600 hover:underline">
          school holiday picks
        </Link>
        .
      </p>
    </div>
  );
}
