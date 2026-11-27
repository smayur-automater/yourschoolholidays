import type { Metadata } from "next";
import Link from "next/link";
import { getAdminStats, listPendingActivities, listPendingVendors } from "@/lib/data/admin";
import { listOpenReports } from "@/lib/data/reports";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const [stats, pendingActivities, pendingVendors, openReports] = await Promise.all([
    getAdminStats(),
    listPendingActivities(),
    listPendingVendors(),
    listOpenReports(),
  ]);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Admin Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Activities" value={stats.approvedActivities} sub={`${stats.pendingActivities} pending`} />
        <StatCard label="Vendors" value={stats.approvedVendors} sub={`${stats.pendingVendors} pending`} />
        <StatCard label="Free activities" value={stats.freeActivities} />
        <StatCard label="Saves" value={stats.totalSaves} />
        <StatCard label="Booking clicks" value={stats.totalBookingClicks} />
        <StatCard label="Open reports" value={stats.openReports} />
        <StatCard label="Users" value={stats.totalUsers} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <QueueCard
          title="Pending activities"
          emptyLabel="No activities waiting for review."
          href="/admin/activities?status=pending"
          items={pendingActivities.map((a) => ({ id: a.id, label: a.title, sub: a.vendorName }))}
        />
        <QueueCard
          title="Pending vendors"
          emptyLabel="No vendors waiting for approval."
          href="/admin/vendors?status=pending"
          items={pendingVendors.map((v) => ({ id: v.id, label: v.name, sub: v.location.suburb }))}
        />
      </div>

      {openReports.length > 0 && (
        <div className="mt-6 rounded-[var(--radius-card)] border border-danger-100 bg-danger-100/30 p-5">
          <h2 className="font-display text-lg font-semibold text-ink-900">🚩 {openReports.length} open report(s)</h2>
          <Link href="/admin/reports" className="mt-1 inline-block text-sm font-medium text-brand-600 hover:underline">
            Review reports →
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
      <p className="text-2xl font-semibold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-warning-500">{sub}</p>}
    </div>
  );
}

function QueueCard({ title, emptyLabel, href, items }: { title: string; emptyLabel: string; href: string; items: { id: string; label: string; sub: string }[] }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink-900">{title}</h2>
        <Link href={href} className="text-sm font-medium text-brand-600 hover:underline">
          View all →
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-ink-500">{emptyLabel}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.slice(0, 5).map((item) => (
            <li key={item.id} className="flex justify-between text-sm">
              <span className="font-medium text-ink-800">{item.label}</span>
              <span className="text-ink-500">{item.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
