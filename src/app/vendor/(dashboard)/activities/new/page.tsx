import type { Metadata } from "next";
import { ActivityForm } from "@/components/vendor/ActivityForm";
import { createActivityAction } from "../actions";

export const metadata: Metadata = { title: "Add Activity" };

export default function NewActivityPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Add an activity</h1>
      <p className="mt-1 text-sm text-ink-500">Takes under 5 minutes. Save as a draft anytime and finish later.</p>
      <div className="mt-6 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <ActivityForm mode="create" action={createActivityAction} />
      </div>
    </div>
  );
}
