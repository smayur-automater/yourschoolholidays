import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { DashboardShell } from "@/components/layout/DashboardShell";

const NAV_ITEMS = [
  { href: "/vendor/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/vendor/activities", label: "My Activities", icon: "🗂" },
  { href: "/vendor/activities/new", label: "Add Activity", icon: "➕" },
  { href: "/vendor/analytics", label: "Analytics", icon: "📈" },
  { href: "/vendor/profile", label: "Business Profile", icon: "🏢" },
  { href: "/vendor/subscription", label: "Subscription", icon: "💳" },
  { href: "/vendor/settings", label: "Settings", icon: "⚙️" },
];

export default async function VendorDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/vendor/dashboard");
  if (user.role !== "vendor") redirect("/");

  const vendor = await getVendorByOwner(user.id);
  if (!vendor) redirect("/vendor/onboarding");

  return (
    <DashboardShell navItems={NAV_ITEMS} badge="Vendor">
      {children}
    </DashboardShell>
  );
}
