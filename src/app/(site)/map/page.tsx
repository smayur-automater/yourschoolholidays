import type { Metadata } from "next";
import { searchActivities } from "@/lib/data/activities";
import { ExploreControls } from "@/components/activity/ExploreControls";
import { MapExplorer } from "@/components/activity/MapExplorer";
import type { AgeBand, BudgetKey, CategoryKey, Environment, SearchFilters } from "@/lib/types/domain";

export const metadata: Metadata = { title: "Map" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function MapPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const filters: SearchFilters = {
    suburb: sp.suburb,
    ageBand: sp.ageBand as AgeBand | undefined,
    dateMode: sp.dateMode as SearchFilters["dateMode"],
    budget: sp.budget as BudgetKey | undefined,
    categories: sp.categories ? (sp.categories.split(",").filter(Boolean) as CategoryKey[]) : undefined,
    environment: sp.environment as Environment | undefined,
    pageSize: 60,
  };
  const result = await searchActivities(filters);
  const activeCount = [filters.ageBand, filters.dateMode, filters.budget, filters.environment, filters.categories?.length].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">Activity map</h1>
      <p className="mt-1 text-sm text-ink-500">{result.total} activities — tap a pin for a quick preview.</p>
      <div className="mt-4">
        <ExploreControls activeCount={activeCount} />
      </div>
      <div className="mt-6">
        <MapExplorer activities={result.items} />
      </div>
    </div>
  );
}
