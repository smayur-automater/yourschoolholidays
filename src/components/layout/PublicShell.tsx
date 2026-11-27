import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import type { AppUser } from "@/lib/types/domain";

export function PublicShell({ user, children }: { user: AppUser | null; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
