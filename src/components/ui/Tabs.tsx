"use client";

import { cn } from "@/lib/utils";

export function Tabs({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { key: string; label: string; count?: number }[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 overflow-x-auto border-b border-ink-100", className)} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          role="tab"
          aria-selected={active === tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            "relative flex shrink-0 items-center gap-1.5 px-4 py-3 text-sm font-semibold transition-base focus-ring",
            active === tab.key ? "text-brand-600" : "text-ink-500 hover:text-ink-700"
          )}
        >
          {tab.label}
          {tab.count != null && (
            <span className="rounded-full bg-ink-100 px-1.5 py-0.5 text-xs text-ink-600">{tab.count}</span>
          )}
          {active === tab.key && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-500" />}
        </button>
      ))}
    </div>
  );
}
