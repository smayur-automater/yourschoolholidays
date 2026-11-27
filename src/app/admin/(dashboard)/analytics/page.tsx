import type { Metadata } from "next";
import { getAdminStats, getPopularBreakdowns } from "@/lib/data/admin";
import { CATEGORY_MAP } from "@/lib/constants";

export const metadata: Metadata = { title: "Admin · Analytics" };

export default async function AdminAnalyticsPage() {
  const [stats, breakdowns] = await Promise.all([getAdminStats(), getPopularBreakdowns()]);
  const maxCategory = Math.max(1, ...breakdowns.categories.map((c) => c.count));
  const maxSuburb = Math.max(1, ...breakdowns.suburbs.map((s) => s.count));

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Analytics</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <BarCard
          title="Popular categories"
          rows={breakdowns.categories.slice(0, 8).map((c) => ({ label: `${CATEGORY_MAP.get(c.key as never)?.emoji ?? ""} ${CATEGORY_MAP.get(c.key as never)?.label ?? c.key}`, count: c.count }))}
          max={maxCategory}
        />
        <BarCard title="Popular suburbs" rows={breakdowns.suburbs.slice(0, 8).map((s) => ({ label: s.suburb, count: s.count }))} max={maxSuburb} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MiniStat label="Searches logged" value={stats.totalBookingClicks + stats.totalSaves} />
        <MiniStat label="Saves" value={stats.totalSaves} />
        <MiniStat label="Booking clicks" value={stats.totalBookingClicks} />
        <MiniStat label="Open reports" value={stats.openReports} />
      </div>
    </div>
  );
}

function BarCard({ title, rows, max }: { title: string; rows: { label: string; count: number }[]; max: number }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-5">
      <h2 className="font-display text-base font-semibold text-ink-900">{title}</h2>
      <div className="mt-4 space-y-2.5">
        {rows.length === 0 && <p className="text-sm text-ink-500">No data yet.</p>}
        {rows.map((row) => (
          <div key={row.label}>
            <div className="flex justify-between text-xs text-ink-600">
              <span>{row.label}</span>
              <span>{row.count}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink-100">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${(row.count / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
      <p className="text-2xl font-semibold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
