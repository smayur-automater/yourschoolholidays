import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { listVendorActivities } from "@/lib/data/activities";
import { getActivityMetrics } from "@/lib/data/analytics";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Vendor Dashboard" };

export default async function VendorDashboardPage() {
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return null;

  const activities = await listVendorActivities(vendor.id);
  const metrics = await getActivityMetrics(activities.map((a) => a.id));
  const totals = Object.values(metrics).reduce(
    (acc, m) => ({ views: acc.views + m.views, saves: acc.saves + m.saves, bookingClicks: acc.bookingClicks + m.bookingClicks }),
    { views: 0, saves: 0, bookingClicks: 0 }
  );
  const topActivities = [...activities].sort((a, b) => (metrics[b.id]?.views ?? 0) - (metrics[a.id]?.views ?? 0)).slice(0, 5);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Welcome back, {vendor.name}</h1>

      {vendor.status === "pending" && (
        <div className="mt-4 rounded-xl border border-warning-500/30 bg-warning-100 px-4 py-3 text-sm text-warning-500">
          Your business profile is awaiting admin approval. You can still create activities as drafts in the meantime.
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Activities" value={activities.length} />
        <StatCard label="Views" value={totals.views} />
        <StatCard label="Saves" value={totals.saves} />
        <StatCard label="Booking clicks" value={totals.bookingClicks} />
      </div>

      <div className="mt-8 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-900">Top-performing activities</h2>
          <Link href="/vendor/activities" className="text-sm font-medium text-brand-600 hover:underline">
            View all →
          </Link>
        </div>
        {topActivities.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500">Add your first activity to start tracking performance.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {topActivities.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-ink-50">
                <div>
                  <p className="font-medium text-ink-900">{a.title}</p>
                  <Badge variant={a.status === "approved" ? "success" : "neutral"} className="mt-1">
                    {a.status}
                  </Badge>
                </div>
                <p className="text-sm text-ink-500">👁 {metrics[a.id]?.views ?? 0}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6">
        <ButtonLink href="/vendor/activities/new">+ Add another activity</ButtonLink>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
      <p className="text-2xl font-semibold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
