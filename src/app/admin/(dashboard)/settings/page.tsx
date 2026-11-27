import type { Metadata } from "next";
import { requireUser } from "@/lib/server/auth";
import { ComingSoon } from "@/components/ui/States";

export const metadata: Metadata = { title: "Admin · Settings" };

export default async function AdminSettingsPage() {
  const user = await requireUser("admin");

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Platform Settings</h1>
      <div className="mt-6 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <h2 className="font-display text-base font-semibold text-ink-900">Signed in as</h2>
        <p className="mt-2 text-sm text-ink-600">{user.fullName} — {user.email}</p>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/50 p-4">
        <ComingSoon />
        <p className="text-sm text-ink-500">Platform-wide configuration, feature flags and admin invites.</p>
      </div>
    </div>
  );
}
