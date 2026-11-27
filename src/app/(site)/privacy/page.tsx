import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Privacy</h1>
      <div className="mt-6 space-y-5 text-ink-700">
        <p>
          We collect only what we need to run the product: your account details, the children and preferences you
          choose to add, and basic usage events (like searches and activity views) so we can improve
          recommendations.
        </p>
        <p>
          <strong>Location.</strong> We only ever store an approximate home location (suburb/postcode) — never a
          precise street address — and it is never shown publicly or to vendors.
        </p>
        <p>
          <strong>Children&apos;s data.</strong> Information about your children (name, age, interests) is visible
          only to you and is used solely to personalise recommendations. It is never shared with vendors or shown
          publicly.
        </p>
        <p>
          <strong>Analytics.</strong> We track anonymised product usage events (searches, saves, booking clicks) to
          understand what&apos;s useful. We do not sell personal data to third parties.
        </p>
      </div>
    </div>
  );
}
