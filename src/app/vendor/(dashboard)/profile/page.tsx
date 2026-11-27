import type { Metadata } from "next";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { ProfileForm } from "./ProfileForm";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Business Profile" };

export default async function VendorProfilePage() {
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return null;

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-2">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Business Profile</h1>
        <Badge variant={vendor.status === "approved" ? "success" : "warning"} className="capitalize">
          {vendor.status}
        </Badge>
      </div>
      <div className="mt-6 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6">
        <ProfileForm vendor={vendor} />
      </div>
    </div>
  );
}
