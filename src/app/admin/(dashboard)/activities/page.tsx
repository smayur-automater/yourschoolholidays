import type { Metadata } from "next";
import Link from "next/link";
import { listActivitiesForAdmin } from "@/lib/data/admin";
import { approveActivityAction, rejectActivityAction } from "../actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import type { ActivityStatus } from "@/lib/types/domain";

export const metadata: Metadata = { title: "Admin · Activities" };

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

const TABS: { key: ActivityStatus | ""; label: string }[] = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Active" },
  { key: "draft", label: "Draft" },
  { key: "rejected", label: "Rejected" },
];

export default async function AdminActivitiesPage({ searchParams }: PageProps) {
  const { status } = await searchParams;
  const activities = await listActivitiesForAdmin(status ? (status as ActivityStatus) : undefined);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Activities</h1>

      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-ink-100">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/admin/activities?status=${tab.key}` : "/admin/activities"}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold ${
              (status ?? "") === tab.key ? "border-brand-500 text-brand-700" : "border-transparent text-ink-500"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {activities.length === 0 ? (
          <EmptyState title="Nothing here" description="No activities match this filter." />
        ) : (
          activities.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink-900">{a.title}</p>
                  <Badge variant={a.status === "approved" ? "success" : a.status === "rejected" ? "danger" : "warning"}>{a.status}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-ink-500">
                  {a.vendorName} · {a.location.suburb}, {a.location.city}
                </p>
              </div>
              {a.status === "pending" && (
                <div className="flex gap-2">
                  <form action={approveActivityAction}>
                    <input type="hidden" name="activityId" value={a.id} />
                    <Button type="submit" size="sm" variant="brand">
                      Approve
                    </Button>
                  </form>
                  <form action={rejectActivityAction}>
                    <input type="hidden" name="activityId" value={a.id} />
                    <Button type="submit" size="sm" variant="ghost" className="text-danger-500">
                      Reject
                    </Button>
                  </form>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
