import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/constants";
import { ComingSoon } from "@/components/ui/States";

export const metadata: Metadata = { title: "Admin · Categories" };

export default function AdminCategoriesPage() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Categories</h1>
        <ComingSoon label="Add / edit categories — coming soon" />
      </div>
      <p className="mt-1 text-sm text-ink-500">Categories are currently a fixed platform-wide list.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map((c) => (
          <div key={c.key} className="flex items-center gap-2 rounded-xl border border-ink-100 bg-surface px-4 py-3">
            <span className="text-xl" aria-hidden>
              {c.emoji}
            </span>
            <span className="text-sm font-medium text-ink-800">{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
