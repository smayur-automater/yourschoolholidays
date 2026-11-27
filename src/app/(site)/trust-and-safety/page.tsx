import type { Metadata } from "next";

export const metadata: Metadata = { title: "Trust & Safety" };

export default function TrustAndSafetyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Trust &amp; Safety</h1>
      <div className="mt-6 space-y-5 text-ink-700">
        <p>
          YourSchoolHolidays.com is a discovery platform — activities are created and managed directly by the
          businesses and organisations that run them. We don&apos;t run the activities ourselves.
        </p>
        <p>
          <strong>Verification.</strong> Vendors go through an approval step before their business profile goes
          live, and every activity is reviewed by our team before it appears in search. A &ldquo;Verified&rdquo;
          badge means we&apos;ve confirmed the vendor&apos;s business details — it is not a safety certification of
          the activity itself.
        </p>
        <p>
          <strong>Pricing &amp; availability.</strong> Prices and dates are set by each vendor and can change.
          Always confirm current pricing, availability and inclusions directly with the provider before booking.
        </p>
        <p>
          <strong>Reviews &amp; ratings.</strong> We never fabricate reviews or ratings. Star ratings only appear
          once we have real parent reviews to show.
        </p>
        <p>
          <strong>Reporting a problem.</strong> Every activity page has a &ldquo;Report this activity&rdquo; link.
          Our team reviews every report and can remove or correct listings that are inaccurate, inappropriate or no
          longer running.
        </p>
      </div>
    </div>
  );
}
