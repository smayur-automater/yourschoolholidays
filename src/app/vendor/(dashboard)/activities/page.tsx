import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { listVendorActivities } from "@/lib/data/activities";
import { getActivityMetrics } from "@/lib/data/analytics";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { formatDateRange } from "@/lib/utils";
import { deleteActivityAction, withdrawActivityAction } from "./actions";
import type { ActivityStatus } from "@/lib/types/domain";

export const metadata: Metadata = { title: "My Activities" };

const STATUS_BADGE: Record<ActivityStatus, { label: string; variant: "neutral" | "brand" | "warning" | "danger" | "success" }> = {
  draft: { label: "Draft", variant: "neutral" },
  pending: { label: "Pending review", variant: "warning" },
  approved: { label: "Active", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
  expired: { label: "Expired", variant: "neutral" },
};

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function VendorActivitiesPage({ searchParams }: PageProps) {
  const { status } = await searchParams;
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return null;

  const activities = await listVendorActivities(vendor.id);
  const metrics = await getActivityMetrics(activities.map((a) => a.id));
  const filtered = status ? activities.filter((a) => a.status === status) : activities;

  const counts = {
    all: activities.length,
    draft: activities.filter((a) => a.status === "draft").length,
    pending: activities.filter((a) => a.status === "pending").length,
    approved: activities.filter((a) => a.status === "approved").length,
    expired: activities.filter((a) => a.status === "expired").length,
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-ink-900">My Activities</h1>
        <ButtonLink href="/vendor/activities/new">+ Add Activity</ButtonLink>
      </div>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-ink-100">
        {[
          { key: "", label: `All (${counts.all})` },
          { key: "approved", label: `Active (${counts.approved})` },
          { key: "draft", label: `Draft (${counts.draft})` },
          { key: "pending", label: `Pending (${counts.pending})` },
          { key: "expired", label: `Expired (${counts.expired})` },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/vendor/activities?status=${tab.key}` : "/vendor/activities"}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold ${
              (status ?? "") === tab.key ? "border-brand-500 text-brand-700" : "border-transparent text-ink-500"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <EmptyState title="No activities here yet" description="Activities you add will show up in the matching tab." />
        ) : (
          filtered.map((activity) => {
            const badge = STATUS_BADGE[activity.status];
            const m = metrics[activity.id];
            return (
              <div key={activity.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-ink-900">{activity.title}</p>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-500">
                    {formatDateRange(activity.dateRanges[0].startDate, activity.dateRanges[0].endDate)} · Ages {activity.ageMin}–{activity.ageMax}
                  </p>
                  <p className="mt-1 text-xs text-ink-400">
                    👁 {m.views} views · ♥ {m.saves} saves · 🔗 {m.bookingClicks} booking clicks
                  </p>
                </div>
                <div className="flex gap-2">
                  <ButtonLink href={`/vendor/activities/${activity.id}/edit`} variant="outline" size="sm">
                    Edit
                  </ButtonLink>
                  {activity.status === "approved" && (
                    <form action={withdrawActivityAction}>
                      <input type="hidden" name="activityId" value={activity.id} />
                      <Button type="submit" variant="ghost" size="sm">
                        Withdraw
                      </Button>
                    </form>
                  )}
                  <form action={deleteActivityAction}>
                    <input type="hidden" name="activityId" value={activity.id} />
                    <Button type="submit" variant="ghost" size="sm" className="text-danger-500">
                      Delete
                    </Button>
                  </form>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
