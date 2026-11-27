import type { Metadata } from "next";
import Link from "next/link";
import { listAllVendors } from "@/lib/data/admin";
import { approveVendorAction, suspendVendorAction } from "../actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import type { VendorStatus } from "@/lib/types/domain";

export const metadata: Metadata = { title: "Admin · Vendors" };

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminVendorsPage({ searchParams }: PageProps) {
  const { status } = await searchParams;
  const vendors = await listAllVendors();
  const filtered = status ? vendors.filter((v) => v.status === status) : vendors;

  const tabs: { key: VendorStatus | ""; label: string }[] = [
    { key: "", label: `All (${vendors.length})` },
    { key: "pending", label: `Pending (${vendors.filter((v) => v.status === "pending").length})` },
    { key: "approved", label: `Approved (${vendors.filter((v) => v.status === "approved").length})` },
    { key: "suspended", label: `Suspended (${vendors.filter((v) => v.status === "suspended").length})` },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Vendors</h1>

      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-ink-100">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/admin/vendors?status=${tab.key}` : "/admin/vendors"}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold ${
              (status ?? "") === tab.key ? "border-brand-500 text-brand-700" : "border-transparent text-ink-500"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <EmptyState title="Nothing here" description="No vendors match this filter." />
        ) : (
          filtered.map((v) => (
            <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink-900">{v.name}</p>
                  <Badge variant={v.status === "approved" ? "success" : v.status === "suspended" ? "danger" : "warning"}>{v.status}</Badge>
                  {v.verified && <Badge variant="brand">✓ Verified</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-ink-500">
                  {v.location.suburb}, {v.location.city} · {v.plan} plan
                </p>
              </div>
              <div className="flex gap-2">
                {v.status !== "approved" && (
                  <form action={approveVendorAction}>
                    <input type="hidden" name="vendorId" value={v.id} />
                    <Button type="submit" size="sm" variant="brand">
                      Approve
                    </Button>
                  </form>
                )}
                {v.status !== "suspended" && (
                  <form action={suspendVendorAction}>
                    <input type="hidden" name="vendorId" value={v.id} />
                    <Button type="submit" size="sm" variant="ghost" className="text-danger-500">
                      Suspend
                    </Button>
                  </form>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
