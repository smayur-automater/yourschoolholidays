import type { Metadata } from "next";
import { listAllUsers } from "@/lib/data/admin";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/States";
import { ComingSoon } from "@/components/ui/States";

export const metadata: Metadata = { title: "Admin · Users" };

export default async function AdminUsersPage() {
  const users = await listAllUsers();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Users</h1>
        <ComingSoon label="Suspend / invite — coming soon" />
      </div>
      <div className="mt-5 space-y-2">
        {users.length === 0 ? (
          <EmptyState title="No users yet" description="Accounts will appear here as people sign up." />
        ) : (
          users.map((u) => (
            <div key={u.id} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-3">
              <Avatar name={u.fullName || u.email} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink-900">{u.fullName || "—"}</p>
                <p className="truncate text-xs text-ink-500">{u.email}</p>
              </div>
              <Badge variant="neutral" className="capitalize">
                {u.role}
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
