import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/server/auth";
import { PublicShell } from "@/components/layout/PublicShell";
import { ButtonLink } from "@/components/ui/Button";
import { getAdminStats } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "List your activities for free",
  description: "Reach thousands of local parents searching for school holiday activities. Free to list, upgrade anytime.",
};

export default async function VendorMarketingPage() {
  const user = await getCurrentUser();
  const stats = await getAdminStats();

  return (
    <PublicShell user={user}>
      <section className="bg-brand-50 px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Reach local parents searching for things to do</h1>
        <p className="mx-auto mt-3 max-w-2xl text-ink-600">
          List your camp, class, museum program or community event for free and get discovered by families
          planning their school holidays.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/vendor/signup" size="lg">
            List your activity — free
          </ButtonLink>
          <ButtonLink href="/login" variant="outline" size="lg">
            Vendor login
          </ButtonLink>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <Feature emoji="📣" title="Free to get started" description="Create your business profile and list up to 3 activities at no cost." />
          <Feature emoji="📊" title="Real performance data" description="See views, saves and booking clicks for every activity you list." />
          <Feature emoji="✅" title="Trusted by families" description="Verified badges and clear pricing build parent confidence before they book." />
        </div>

        <div className="mt-12 rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6 text-center">
          <p className="font-display text-lg text-ink-900">
            Already {stats.approvedVendors}+ local businesses listing {stats.approvedActivities}+ activities with us.
          </p>
        </div>

        <div className="mt-10">
          <h2 className="text-center font-display text-xl font-semibold text-ink-900">Simple plans that grow with you</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <PlanCard name="Free" price="$0" features={["Up to 3 listings", "Standard placement", "Basic analytics"]} />
            <PlanCard name="Pro" price="$29/mo" features={["Unlimited listings", "Featured placement", "Full analytics"]} highlighted />
            <PlanCard name="Business" price="$79/mo" features={["Everything in Pro", "Priority support", "Campaign tools"]} />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

function Feature({ emoji, title, description }: { emoji: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl" aria-hidden>
        {emoji}
      </div>
      <h3 className="mt-2 font-display text-base font-semibold text-ink-900">{title}</h3>
      <p className="mt-1 text-sm text-ink-500">{description}</p>
    </div>
  );
}

function PlanCard({ name, price, features, highlighted }: { name: string; price: string; features: string[]; highlighted?: boolean }) {
  return (
    <div className={`rounded-[var(--radius-card)] border p-5 ${highlighted ? "border-brand-500 bg-brand-50" : "border-ink-100 bg-surface"}`}>
      <h3 className="font-display text-base font-semibold text-ink-900">{name}</h3>
      <p className="mt-1 text-xl font-semibold text-ink-900">{price}</p>
      <ul className="mt-3 space-y-1 text-sm text-ink-600">
        {features.map((f) => (
          <li key={f}>✓ {f}</li>
        ))}
      </ul>
    </div>
  );
}
