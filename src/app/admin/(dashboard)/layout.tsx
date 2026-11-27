import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/activities", label: "Activities", icon: "🗂" },
  { href: "/admin/vendors", label: "Vendors", icon: "🏢" },
  { href: "/admin/reports", label: "Reports", icon: "🚩" },
  { href: "/admin/users", label: "Users", icon: "👤" },
  { href: "/admin/categories", label: "Categories", icon: "🏷" },
  { href: "/admin/analytics", label: "Analytics", icon: "📈" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  return (
    <DashboardShell navItems={NAV_ITEMS} badge="Admin">
      {children}
    </DashboardShell>
  );
}
