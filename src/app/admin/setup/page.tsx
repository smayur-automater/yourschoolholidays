import { redirect } from "next/navigation";
import Link from "next/link";
import { hasAdmin } from "@/lib/server/auth";
import { AuthShell } from "@/components/layout/AuthShell";
import { AdminSetupForm } from "./AdminSetupForm";

// This checks live admin-existence state on every request — it must never
// be statically prerendered, or the check would freeze at build time.
export const dynamic = "force-dynamic";

export default async function AdminSetupPage() {
  if (await hasAdmin()) redirect("/login?next=/admin");

  return (
    <AuthShell title="Set up admin access" subtitle="This one-time setup is only available while no admin account exists.">
      <AdminSetupForm />
      <p className="mt-5 text-center text-sm text-ink-500">
        <Link href="/" className="font-semibold text-brand-600 hover:underline">
          ← Back to site
        </Link>
      </p>
    </AuthShell>
  );
}
