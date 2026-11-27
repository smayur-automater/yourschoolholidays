import type { Metadata } from "next";
import Link from "next/link";
import { HeroSearch } from "@/components/marketing/HeroSearch";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { ButtonLink } from "@/components/ui/Button";
import { getFeaturedActivities } from "@/lib/data/activities";
import { getAdminStats } from "@/lib/data/admin";
import { getCurrentUser } from "@/lib/server/auth";
import { listSavedActivities } from "@/lib/data/favourites";
import { CATEGORIES, CITIES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "YourSchoolHolidays.com — Discover something amazing to do with your kids",
};

export default async function HomePage() {
  const [featured, stats, user] = await Promise.all([getFeaturedActivities(undefined, 8), getAdminStats(), getCurrentUser()]);
  const savedIds = new Set(user?.role === "parent" ? (await listSavedActivities(user.id)).map((a) => a.id) : []);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-paper px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm">
            🌤 School holidays are coming up
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-ink-900 sm:text-5xl">
            Find something <span className="italic text-brand-600">amazing</span> for your kids.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-balance text-base text-ink-600 sm:text-lg">
            Discover free and paid school holiday activities, camps, events and experiences near you —
            personalised for your family.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-4xl">
          <HeroSearch />
        </div>

        <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/vendor/signup" variant="ghost" size="sm">
            I&apos;m a Business — list an activity →
          </ButtonLink>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-ink-500">
          <Stat value={stats.approvedActivities} label="activities listed" />
          <Stat value={stats.approvedVendors} label="trusted local vendors" />
          <Stat value={stats.freeActivities} label="completely free" />
          <Stat value={CITIES.length} label="cities covered" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-xl font-semibold text-ink-900">Browse by category</h2>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              href={`/explore?categories=${cat.key}`}
              className="flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-ink-100 bg-surface px-5 py-4 text-sm font-medium text-ink-700 transition-base hover:border-brand-300 hover:bg-brand-50"
            >
              <span className="text-2xl" aria-hidden>
                {cat.emoji}
              </span>
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-xl font-semibold text-ink-900">🔥 Trending this week</h2>
            <Link href="/explore" className="text-sm font-medium text-brand-600 hover:underline">
              See all →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((a) => (
              <ActivityCard key={a.id} activity={a} saved={savedIds.has(a.id)} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-[var(--radius-card)] bg-ink-900 px-6 py-10 text-center sm:px-16">
          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">School Holidays — what&apos;s happening near you?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-300">
            Free activities, camps, STEM, creative workshops and more — browse by city and build your family&apos;s holiday plan.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {CITIES.map((c) => (
              <ButtonLink key={c.slug} href={`/school-holidays/${c.slug}`} variant="outline" size="sm" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                {c.label}
              </ButtonLink>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-center font-display text-xl font-semibold text-ink-900">How it works</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <Step emoji="👨‍👩‍👧" title="Tell us about your family" description="Your location, your kids' ages and what they love." />
          <Step emoji="✨" title="Discover personalised picks" description="We'll surface activities that actually match — free, paid, indoor or outdoor." />
          <Step emoji="📅" title="Book directly with the provider" description="No middleman — book straight through the activity provider's own page." />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="rounded-[var(--radius-card)] border border-brand-100 bg-brand-50 px-6 py-10 text-center sm:px-16">
          <h2 className="font-display text-2xl font-semibold text-ink-900">Running kids activities?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">
            List your activity for free and reach thousands of local parents searching for things to do with their
            kids this school holidays.
          </p>
          <ButtonLink href="/vendor/signup" size="lg" className="mt-6">
            List your activity — it&apos;s free
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <span>
      <strong className="font-display text-lg text-ink-900">{value}+</strong> {label}
    </span>
  );
}

function Step({ emoji, title, description }: { emoji: string; title: string; description: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-100 bg-surface p-6 text-center">
      <div className="text-3xl" aria-hidden>
        {emoji}
      </div>
      <h3 className="mt-3 font-display text-base font-semibold text-ink-900">{title}</h3>
      <p className="mt-1.5 text-sm text-ink-500">{description}</p>
    </div>
  );
}
