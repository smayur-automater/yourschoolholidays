import type { Metadata } from "next";
import { requireUser } from "@/lib/server/auth";
import { getVendorByOwner } from "@/lib/data/vendors";
import { Badge } from "@/components/ui/Badge";
import { ComingSoon } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Subscription" };

const PLANS = [
  { key: "free", name: "Free", price: "$0/mo", features: ["Up to 3 activity listings", "Standard placement in search", "Basic analytics"] },
  { key: "pro", name: "Pro", price: "$29/mo", features: ["Unlimited listings", "Featured placement", "Full analytics", "More photos per activity"] },
  { key: "business", name: "Business", price: "$79/mo", features: ["Everything in Pro", "Priority support", "Campaign tools", "Early access to direct booking"] },
] as const;

export default async function VendorSubscriptionPage() {
  const user = await requireUser("vendor");
  const vendor = await getVendorByOwner(user.id);
  if (!vendor) return null;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Subscription</h1>
      <p className="mt-1 text-sm text-ink-500">
        You&apos;re currently on the <strong className="capitalize text-ink-800">{vendor.plan}</strong> plan.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {PLANS.map((plan) => (
          <div key={plan.key} className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink-900">{plan.name}</h2>
              {vendor.plan === plan.key && <Badge variant="brand">Current</Badge>}
            </div>
            <p className="mt-1 text-2xl font-semibold text-ink-900">{plan.price}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-600">
              {plan.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
            {plan.key !== "free" && vendor.plan !== plan.key && (
              <Button variant="outline" size="sm" className="mt-4 w-full" disabled>
                Upgrade — Coming soon
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/50 p-4">
        <ComingSoon label="Billing & payments coming soon" />
        <p className="text-sm text-ink-500">
          Paid plans and booking commissions will open once the marketplace foundations are fully stable.
        </p>
      </div>
    </div>
  );
}
