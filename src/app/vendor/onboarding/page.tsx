import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { AuthShell } from "@/components/layout/AuthShell";
import { VendorOnboardingForm } from "./VendorOnboardingForm";

export default async function VendorOnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/vendor/onboarding");
  if (user.role !== "vendor") redirect("/");

  const existing = await getVendorByOwner(user.id);
  if (existing) redirect("/vendor/dashboard");

  return (
    <AuthShell title="Tell us about your business" subtitle="This takes under a minute — you can add full details later." width="max-w-lg">
      <VendorOnboardingForm />
    </AuthShell>
  );
}
