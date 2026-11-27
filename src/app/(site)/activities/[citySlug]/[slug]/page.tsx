import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getActivityBySlug, getSimilarActivities } from "@/lib/data/activities";
import { isSaved } from "@/lib/data/favourites";
import { getCurrentUser } from "@/lib/server/auth";
import { track } from "@/lib/data/analytics";
import { CATEGORY_MAP } from "@/lib/constants";
import { formatDateRange } from "@/lib/utils";
import { ImageGallery } from "@/components/activity/ImageGallery";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { SaveButton } from "@/components/activity/SaveButton";
import { BookingButton } from "@/components/activity/BookingButton";
import { ReportModal } from "@/components/activity/ReportModal";
import { ActivityMap } from "@/components/activity/ActivityMap";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { CategoryLanding, categoryLandingMetadata } from "./CategoryLanding";
import type { CategoryKey } from "@/lib/types/domain";

interface PageProps {
  params: Promise<{ citySlug: string; slug: string }>;
}

function isCategoryKey(slug: string): slug is CategoryKey {
  return CATEGORY_MAP.has(slug as CategoryKey);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { citySlug, slug } = await params;
  if (isCategoryKey(slug)) return categoryLandingMetadata(citySlug, slug);

  const activity = await getActivityBySlug(citySlug, slug);
  if (!activity) return { title: "Activity not found" };

  const title = `${activity.title} | ${activity.location.suburb}`;
  const description = activity.summary;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: activity.images[0] ? [{ url: activity.images[0].url }] : undefined,
    },
    alternates: { canonical: `/activities/${activity.citySlug}/${activity.slug}` },
  };
}

export default async function ActivityDetailPage({ params }: PageProps) {
  const { citySlug, slug } = await params;
  // Category keys (e.g. /activities/sydney/stem) take this same route, per
  // the product brief's SEO URL scheme — see section 25.
  if (isCategoryKey(slug)) return <CategoryLanding citySlug={citySlug} categoryKey={slug} />;

  const activity = await getActivityBySlug(citySlug, slug);
  if (!activity) notFound();

  const [user, similar] = await Promise.all([getCurrentUser(), getSimilarActivities(activity)]);
  const saved = user?.role === "parent" ? await isSaved(user.id, activity.id) : false;
  await track("activity_view", { activityId: activity.id });

  const range = activity.dateRanges[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: activity.title,
    description: activity.summary,
    startDate: range.startDate,
    endDate: range.endDate,
    image: activity.images.map((i) => i.url),
    location: {
      "@type": "Place",
      name: activity.location.suburb,
      address: { "@type": "PostalAddress", addressLocality: activity.location.suburb, addressRegion: activity.location.state, addressCountry: "AU" },
    },
    offers:
      activity.priceType === "free"
        ? { "@type": "Offer", price: "0", priceCurrency: "AUD" }
        : { "@type": "Offer", price: activity.priceFrom ?? undefined, priceCurrency: "AUD" },
    organizer: { "@type": "Organization", name: activity.vendor.name },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="mb-4 text-sm text-ink-400">
        <Link href="/explore" className="hover:text-ink-600">
          Explore
        </Link>{" "}
        / {activity.location.city} / {activity.title}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <ImageGallery images={activity.images} title={activity.title} />

          <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {activity.categories.map((c) => {
                  const cat = CATEGORY_MAP.get(c);
                  return cat ? (
                    <Badge key={c} variant="brand">
                      {cat.emoji} {cat.label}
                    </Badge>
                  ) : null;
                })}
              </div>
              <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">{activity.title}</h1>
              <p className="mt-1 text-sm text-ink-500">
                By{" "}
                <Link href={`/vendors/${activity.vendor.slug}`} className="font-medium text-ink-700 hover:underline">
                  {activity.vendor.name}
                </Link>
                {activity.vendor.verified && <span className="ml-1 text-brand-600">✓ Verified</span>}
              </p>
            </div>
            <SaveButton activityId={activity.id} initialSaved={saved} />
          </div>

          <Rating value={null} count={null} />

          <p className="mt-5 text-ink-700">{activity.description}</p>

          {activity.whatToExpect.length > 0 && (
            <Section title="What children will do">
              <ul className="space-y-2">
                {activity.whatToExpect.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink-700">
                    <span className="text-brand-500" aria-hidden>
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {activity.parentNotes.length > 0 && (
            <Section title="What parents should know">
              <ul className="space-y-2">
                {activity.parentNotes.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink-700">
                    <span className="text-accent-500" aria-hidden>
                      ●
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(activity.accessibilityInfo || activity.cancellationInfo) && (
            <Section title="Good to know">
              <dl className="space-y-3 text-sm">
                {activity.accessibilityInfo && (
                  <div>
                    <dt className="font-semibold text-ink-800">Accessibility</dt>
                    <dd className="text-ink-600">{activity.accessibilityInfo}</dd>
                  </div>
                )}
                {activity.cancellationInfo && (
                  <div>
                    <dt className="font-semibold text-ink-800">Cancellation policy</dt>
                    <dd className="text-ink-600">{activity.cancellationInfo}</dd>
                  </div>
                )}
              </dl>
            </Section>
          )}

          <Section title="Location">
            <p className="mb-3 text-sm text-ink-600">
              {activity.location.suburb}, {activity.location.city} {activity.location.postcode}
            </p>
            <ActivityMap points={[{ id: activity.id, lat: activity.location.lat, lng: activity.location.lng, label: activity.title }]} />
          </Section>

          <div className="mt-6">
            <ReportModal activityId={activity.id} />
          </div>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-5 shadow-[var(--shadow-card)]">
            <PriceTag priceType={activity.priceType} priceFrom={activity.priceFrom} priceTo={activity.priceTo} className="text-xl" />
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Dates" value={formatDateRange(range.startDate, range.endDate)} />
              <Row label="Ages" value={`${activity.ageMin}–${activity.ageMax} years`} />
              <Row label="Environment" value={activity.environment === "both" ? "Indoor & outdoor" : activity.environment} />
              {activity.durationMinutes && <Row label="Duration" value={`${activity.durationMinutes} minutes`} />}
            </dl>
            <div className="mt-5 space-y-2">
              <BookingButton activityId={activity.id} bookingUrl={activity.bookingUrl} />
              <p className="text-center text-xs text-ink-400">You&apos;ll be taken to {activity.vendor.name}&apos;s booking page.</p>
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <div className="mt-14">
          <h2 className="font-display text-xl font-semibold text-ink-900">Similar activities</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 border-t border-ink-100 pt-8">
      <h2 className="mb-3 font-display text-lg font-semibold text-ink-900">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-500">{label}</dt>
      <dd className="font-medium text-ink-800">{value}</dd>
    </div>
  );
}
