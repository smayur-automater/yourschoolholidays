"use client";

import { useActionState, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Label, Select, Textarea, Input } from "@/components/ui/Input";
import { fileReportAction, type ReportState } from "@/lib/actions/reports";

const initialState: ReportState = {};

export function ReportModal({ activityId }: { activityId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(fileReportAction, initialState);

  return (
    <>
      <button onClick={() => setOpen(true)} className="text-xs font-medium text-ink-400 underline-offset-2 hover:text-ink-600 hover:underline">
        Report this activity
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Report this activity">
        {state.success ? (
          <div className="py-4 text-center">
            <p className="text-sm text-ink-700">Thanks — our team will review this shortly.</p>
            <Button className="mt-4" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        ) : (
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="activityId" value={activityId} />
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Select id="reason" name="reason" required defaultValue="">
                <option value="" disabled>
                  Choose a reason
                </option>
                <option value="incorrect_info">Incorrect information</option>
                <option value="inappropriate">Inappropriate content</option>
                <option value="scam">Looks like a scam</option>
                <option value="closed">No longer running</option>
                <option value="other">Other</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="details">Details (optional)</Label>
              <Textarea id="details" name="details" rows={3} placeholder="Anything else we should know?" />
            </div>
            <div>
              <Label htmlFor="reporterEmail">Your email (optional)</Label>
              <Input id="reporterEmail" name="reporterEmail" type="email" placeholder="So we can follow up" />
            </div>
            {state.error && <p className="text-sm text-danger-500">{state.error}</p>}
            <Button type="submit" className="w-full" disabled={pending} variant="danger">
              {pending ? "Submitting…" : "Submit report"}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
