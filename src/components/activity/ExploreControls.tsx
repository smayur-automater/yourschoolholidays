"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { FilterDrawer } from "@/components/ui/FilterDrawer";
import { cn } from "@/lib/utils";
import { AGE_BANDS, BUDGETS, CATEGORIES } from "@/lib/constants";
import type { CategoryKey } from "@/lib/types/domain";

const DATE_MODES = [
  { key: "", label: "Any date" },
  { key: "today", label: "Today" },
  { key: "tomorrow", label: "Tomorrow" },
  { key: "weekend", label: "This weekend" },
  { key: "holidays", label: "School holidays" },
] as const;

const ENVIRONMENTS = [
  { key: "", label: "Any" },
  { key: "indoor", label: "Indoor" },
  { key: "outdoor", label: "Outdoor" },
] as const;

export function ExploreControls({ activeCount }: { activeCount: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [suburbInput, setSuburbInput] = useState(searchParams.get("suburb") ?? "");

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function toggleCategory(key: CategoryKey) {
    const current = searchParams.get("categories")?.split(",").filter(Boolean) ?? [];
    const next = current.includes(key) ? current.filter((c) => c !== key) : [...current, key];
    setParam("categories", next.join(",") || null);
  }

  const activeCategories = new Set((searchParams.get("categories")?.split(",").filter(Boolean) ?? []) as CategoryKey[]);
  const environment = searchParams.get("environment") ?? "";
  const dateMode = searchParams.get("dateMode") ?? "";
  const ageBand = searchParams.get("ageBand") ?? "";
  const budget = searchParams.get("budget") ?? "";
  const sort = searchParams.get("sort") ?? "relevance";

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setParam("suburb", suburbInput || null);
        }}
        className="flex gap-2"
      >
        <Input
          value={suburbInput}
          onChange={(e) => setSuburbInput(e.target.value)}
          placeholder="Search by suburb or postcode…"
          className="flex-1"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
        <Button type="button" variant="outline" onClick={() => setDrawerOpen(true)}>
          Filters {activeCount > 0 && <span className="ml-1 rounded-full bg-brand-500 px-1.5 text-xs text-white">{activeCount}</span>}
        </Button>
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => toggleCategory(cat.key)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-base",
              activeCategories.has(cat.key) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600 hover:bg-ink-50"
            )}
          >
            <span aria-hidden>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filters"
        footer={
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => {
                router.push(pathname);
                setDrawerOpen(false);
              }}
            >
              Clear all
            </Button>
            <Button className="flex-1" onClick={() => setDrawerOpen(false)}>
              Show results
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          <FilterGroup label="Child's age">
            <ChipRow
              options={[{ key: "", label: "Any age" }, ...AGE_BANDS.map((b) => ({ key: b.key, label: b.label }))]}
              active={ageBand}
              onSelect={(v) => setParam("ageBand", v || null)}
            />
          </FilterGroup>
          <FilterGroup label="Date">
            <ChipRow options={DATE_MODES} active={dateMode} onSelect={(v) => setParam("dateMode", v || null)} />
          </FilterGroup>
          <FilterGroup label="Price">
            <ChipRow
              options={[{ key: "", label: "Any price" }, ...BUDGETS.filter((b) => b.key !== "any").map((b) => ({ key: b.key, label: b.label }))]}
              active={budget}
              onSelect={(v) => setParam("budget", v || null)}
            />
          </FilterGroup>
          <FilterGroup label="Environment">
            <ChipRow options={ENVIRONMENTS} active={environment} onSelect={(v) => setParam("environment", v || null)} />
          </FilterGroup>
          <FilterGroup label="Sort by">
            <ChipRow
              options={[
                { key: "relevance", label: "Relevance" },
                { key: "distance", label: "Distance" },
                { key: "soonest", label: "Soonest" },
                { key: "price-low", label: "Price: low to high" },
              ]}
              active={sort}
              onSelect={(v) => setParam("sort", v === "relevance" ? null : v)}
            />
          </FilterGroup>
        </div>
      </FilterDrawer>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2.5 text-sm font-semibold text-ink-900">{label}</h3>
      {children}
    </div>
  );
}

function ChipRow({
  options,
  active,
  onSelect,
}: {
  options: readonly { key: string; label: string }[];
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.key || "any"}
          onClick={() => onSelect(opt.key)}
          className={cn(
            "rounded-full border px-3 py-1.5 text-sm font-medium transition-base",
            active === opt.key ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600 hover:bg-ink-50"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
