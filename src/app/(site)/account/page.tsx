import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink, Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-4">
        <Avatar name={user.fullName || user.email} size={56} />
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">{user.fullName || "Your account"}</h1>
          <p className="text-sm text-ink-500">{user.email}</p>
        </div>
        <Badge variant="brand" className="ml-auto capitalize">
          {user.role}
        </Badge>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {user.role === "parent" && (
          <>
            <ButtonLink href="/family" variant="outline">
              My Family &amp; Preferences
            </ButtonLink>
            <ButtonLink href="/saved" variant="outline">
              Saved Activities
            </ButtonLink>
          </>
        )}
        {user.role === "vendor" && (
          <ButtonLink href="/vendor/dashboard" variant="outline">
            Vendor Dashboard
          </ButtonLink>
        )}
        {user.role === "admin" && (
          <ButtonLink href="/admin" variant="outline">
            Admin Dashboard
          </ButtonLink>
        )}
      </div>

      <form action="/api/auth/signout" method="post" className="mt-8">
        <Button variant="ghost" type="submit">
          Log out
        </Button>
      </form>
    </div>
  );
}
