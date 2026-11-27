import type { Metadata } from "next";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { listVendorActivities } from "@/lib/data/activities";
import { getActivityMetrics } from "@/lib/data/analytics";
import { EmptyState } from "@/components/ui/States";

export const metadata: Metadata = { title: "Analytics" };

export default async function VendorAnalyticsPage() {
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return null;

  const activities = await listVendorActivities(vendor.id);
  const metrics = await getActivityMetrics(activities.map((a) => a.id));

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Analytics</h1>
      <p className="mt-1 text-sm text-ink-500">Views, saves and booking clicks per activity.</p>

      <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border border-ink-100 bg-surface">
        {activities.length === 0 ? (
          <EmptyState title="No data yet" description="Metrics will appear here once your activities go live." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Saves</th>
                <th className="px-4 py-3">Booking clicks</th>
                <th className="px-4 py-3">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => {
                const m = metrics[a.id];
                const conversion = m.views > 0 ? `${Math.round((m.bookingClicks / m.views) * 100)}%` : "—";
                return (
                  <tr key={a.id} className="border-b border-ink-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-ink-900">{a.title}</td>
                    <td className="px-4 py-3 capitalize text-ink-600">{a.status}</td>
                    <td className="px-4 py-3">{m.views}</td>
                    <td className="px-4 py-3">{m.saves}</td>
                    <td className="px-4 py-3">{m.bookingClicks}</td>
                    <td className="px-4 py-3">{conversion}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
