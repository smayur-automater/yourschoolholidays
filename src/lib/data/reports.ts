import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";

export async function fileReport(input: { activityId: string; reason: string; details: string; reporterEmail: string | null }) {
  const store = db();
  store.reports.push({
    id: nanoid(),
    activityId: input.activityId,
    reporterEmail: input.reporterEmail,
    reason: input.reason,
    details: input.details,
    status: "open",
    createdAt: new Date().toISOString(),
  });
  saveDb();
}

export async function listOpenReports() {
  const store = db();
  const activitiesById = new Map(store.activities.map((a) => [a.id, a]));
  return store.reports
    .filter((r) => r.status === "open")
    .map((r) => ({ ...r, activityTitle: activitiesById.get(r.activityId)?.title ?? "Deleted activity" }));
}

export async function resolveReport(reportId: string) {
  const report = db().reports.find((r) => r.id === reportId);
  if (!report) return;
  report.status = "resolved";
  saveDb();
}
