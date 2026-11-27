import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { getActivityById } from "@/lib/data/activities";
import { ActivityForm } from "@/components/vendor/ActivityForm";
import { updateActivityAction } from "../../actions";

export const metadata: Metadata = { title: "Edit Activity" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditActivityPage({ params }: PageProps) {
  const { id } = await params;
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  const activity = await getActivityById(id);

  if (!activity) notFound();
  if (!vendor || activity.vendorId !== vendor.id) redirect("/vendor/activities");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Edit activity</h1>
      <p className="mt-1 text-sm text-ink-500">Changes to an approved activity will need to be re-reviewed.</p>
      <div className="mt-6 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <ActivityForm mode="edit" activity={activity} action={updateActivityAction} />
      </div>
    </div>
  );
}
