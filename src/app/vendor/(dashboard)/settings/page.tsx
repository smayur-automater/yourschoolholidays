import type { Metadata } from "next";
import { requireUser } from "@/lib/server/auth";
import { ComingSoon } from "@/components/ui/States";

export const metadata: Metadata = { title: "Settings" };

export default async function VendorSettingsPage() {
  const user = await requireUser("vendor");

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Settings</h1>

      <div className="mt-6 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <h2 className="font-display text-base font-semibold text-ink-900">Account</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-500">Name</dt>
            <dd className="text-ink-800">{user.fullName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">Email</dt>
            <dd className="text-ink-800">{user.email}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/50 p-4">
        <ComingSoon />
        <p className="text-sm text-ink-500">Notification preferences, staff accounts and password change.</p>
      </div>
    </div>
  );
}
