"use server";

import { fileReport } from "@/lib/data/reports";

export interface ReportState {
  success?: boolean;
  error?: string;
}

export async function fileReportAction(_prev: ReportState, formData: FormData): Promise<ReportState> {
  const activityId = String(formData.get("activityId") || "");
  const reason = String(formData.get("reason") || "");
  const details = String(formData.get("details") || "");
  const reporterEmail = String(formData.get("reporterEmail") || "") || null;

  if (!activityId || !reason) return { error: "Please choose a reason for your report." };

  await fileReport({ activityId, reason, details, reporterEmail });
  return { success: true };
}
