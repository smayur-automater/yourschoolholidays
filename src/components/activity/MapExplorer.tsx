"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ActivityMap } from "@/components/activity/ActivityMap";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { cn } from "@/lib/utils";
import type { ActivityWithVendor } from "@/lib/types/domain";

export function MapExplorer({ activities }: { activities: ActivityWithVendor[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("map");
  const selected = activities.find((a) => a.id === selectedId) ?? null;

  const points = activities.map((a) => ({ id: a.id, lat: a.location.lat, lng: a.location.lng, label: a.title }));

  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-full bg-ink-100 p-1 lg:hidden">
        {(["map", "list"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={cn(
              "flex-1 rounded-full py-2 text-sm font-semibold capitalize transition-base",
              view === v ? "bg-surface shadow-sm" : "text-ink-500"
            )}
          >
            {v === "map" ? "🗺 Map" : "📋 List"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className={cn("max-h-[70vh] space-y-2 overflow-y-auto lg:block", view === "map" && "hidden lg:block")}>
          {activities.length === 0 && <p className="p-4 text-sm text-ink-500">No activities match these filters.</p>}
          {activities.map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedId(a.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-base",
                selectedId === a.id ? "border-brand-500 bg-brand-50" : "border-ink-100 hover:bg-ink-50"
              )}
            >
              {a.images[0] && (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                  <Image src={a.images[0].url} alt={a.images[0].alt} fill sizes="56px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{a.title}</p>
                <p className="truncate text-xs text-ink-500">{a.location.suburb}</p>
              </div>
              <PriceTag priceType={a.priceType} priceFrom={a.priceFrom} priceTo={a.priceTo} className="text-xs" />
            </button>
          ))}
        </div>

        <div className={cn("relative", view === "list" && "hidden lg:block")}>
          <ActivityMap points={points} height={560} zoom={11} onSelect={setSelectedId} />
          {selected && (
            <div className="absolute bottom-4 left-4 right-4 z-10 flex gap-3 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-3 shadow-[var(--shadow-float)] sm:left-4 sm:right-auto sm:w-80">
              {selected.images[0] && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  <Image src={selected.images[0].url} alt={selected.images[0].alt} fill sizes="64px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{selected.title}</p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-500">
                  <Badge variant="neutral">Ages {selected.ageMin}–{selected.ageMax}</Badge>
                  <PriceTag priceType={selected.priceType} priceFrom={selected.priceFrom} priceTo={selected.priceTo} className="text-xs" />
                </div>
                <Link href={`/activities/${selected.citySlug}/${selected.slug}`} className="mt-1.5 inline-block text-xs font-semibold text-brand-600 hover:underline">
                  View activity →
                </Link>
              </div>
              <button onClick={() => setSelectedId(null)} className="h-6 w-6 shrink-0 text-ink-400 hover:text-ink-700" aria-label="Close preview">
                ✕
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
