import { getCurrentUser } from "@/lib/server/auth";
import { PublicShell } from "@/components/layout/PublicShell";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return <PublicShell user={user}>{children}</PublicShell>;
}
