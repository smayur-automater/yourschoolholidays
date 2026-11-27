import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { searchActivities } from "@/lib/data/activities";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { ButtonLink } from "@/components/ui/Button";
import { CITIES, SCHOOL_HOLIDAYS_START, SCHOOL_HOLIDAYS_END } from "@/lib/constants";
import type { CategoryKey } from "@/lib/types/domain";

interface PageProps {
  params: Promise<{ citySlug: string }>;
}

export async function generateStaticParams() {
  return CITIES.map((c) => ({ citySlug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { citySlug } = await params;
  const city = CITIES.find((c) => c.slug === citySlug);
  if (!city) return {};
  return {
    title: `School Holiday Activities in ${city.label}`,
    description: `Free and paid school holiday activities, camps and events for kids in ${city.label}. Updated regularly.`,
    alternates: { canonical: `/school-holidays/${citySlug}` },
  };
}

const SECTIONS: { key: string; label: string; filters: { budget?: "free" | "under-25"; categories?: CategoryKey[]; environment?: "indoor" | "outdoor" } }[] = [
  { key: "trending", label: "🔥 Trending", filters: {} },
  { key: "free", label: "🆓 Free", filters: { budget: "free" } },
  { key: "under25", label: "💰 Under $25", filters: { budget: "under-25" } },
  { key: "camps", label: "🏕 Camps", filters: { categories: ["camps"] } },
  { key: "stem", label: "🧪 STEM", filters: { categories: ["stem"] } },
  { key: "creative", label: "🎨 Creative", filters: { categories: ["art", "creative"] } },
  { key: "sport", label: "⚽ Sport", filters: { categories: ["sport"] } },
  { key: "indoor", label: "☔ Indoor", filters: { environment: "indoor" } },
  { key: "outdoor", label: "🌳 Outdoor", filters: { environment: "outdoor" } },
];

export default async function SchoolHolidaysCityPage({ params }: PageProps) {
  const { citySlug } = await params;
  const city = CITIES.find((c) => c.slug === citySlug);
  if (!city) notFound();

  const sectionsWithResults = await Promise.all(
    SECTIONS.map(async (section) => {
      const result = await searchActivities({
        dateMode: "holidays",
        budget: section.filters.budget,
        categories: section.filters.categories,
        environment: section.filters.environment,
        sort: section.key === "trending" ? "relevance" : undefined,
        pageSize: 8,
      });
      return { ...section, items: result.items.filter((a) => a.citySlug === citySlug) };
    })
  );

  const visibleSections = sectionsWithResults.filter((s) => s.items.length > 0);

  return (
    <div>
      <section className="bg-brand-50 px-4 py-14 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">School Holidays in {city.label}</h1>
        <p className="mx-auto mt-3 max-w-xl text-ink-600">
          What&apos;s happening near you from {new Date(SCHOOL_HOLIDAYS_START).toLocaleDateString("en-AU", { day: "numeric", month: "short" })} to{" "}
          {new Date(SCHOOL_HOLIDAYS_END).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}.
        </p>
        <ButtonLink href={`/explore?suburb=${city.label}&dateMode=holidays`} size="lg" className="mt-6">
          Build my holiday
        </ButtonLink>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {visibleSections.length === 0 && <p className="text-center text-ink-500">No activities found for {city.label} yet — check back soon.</p>}
        {visibleSections.map((section) => (
          <div key={section.key} className="mb-12">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-xl font-semibold text-ink-900">{section.label}</h2>
              <Link href={`/explore?dateMode=holidays&suburb=${city.label}`} className="text-sm font-medium text-brand-600 hover:underline">
                See all →
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {section.items.map((a) => (
                <ActivityCard key={a.id} activity={a} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
