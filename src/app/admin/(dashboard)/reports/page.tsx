import type { Metadata } from "next";
import { listOpenReports } from "@/lib/data/reports";
import { resolveReportAction } from "../actions";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";

export const metadata: Metadata = { title: "Admin · Reports" };

export default async function AdminReportsPage() {
  const reports = await listOpenReports();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Reported Activities</h1>
      <div className="mt-5 space-y-3">
        {reports.length === 0 ? (
          <EmptyState icon="✅" title="No open reports" description="You're all caught up." />
        ) : (
          reports.map((r) => (
            <div key={r.id} className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink-900">{r.activityTitle}</p>
                  <p className="mt-0.5 text-sm text-ink-600">Reason: {r.reason.replace("_", " ")}</p>
                  {r.details && <p className="mt-1 text-sm text-ink-500">&ldquo;{r.details}&rdquo;</p>}
                  {r.reporterEmail && <p className="mt-1 text-xs text-ink-400">Reporter: {r.reporterEmail}</p>}
                </div>
                <form action={resolveReportAction}>
                  <input type="hidden" name="reportId" value={r.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Mark resolved
                  </Button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
