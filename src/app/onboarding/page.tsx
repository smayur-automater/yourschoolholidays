import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { AuthShell } from "@/components/layout/AuthShell";
import { OnboardingWizard } from "./OnboardingWizard";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/onboarding");
  if (user.role !== "parent") redirect("/");

  return (
    <AuthShell title="Welcome to YourSchoolHolidays" subtitle="A few quick questions to personalise your experience." width="max-w-lg">
      <OnboardingWizard />
    </AuthShell>
  );
}
