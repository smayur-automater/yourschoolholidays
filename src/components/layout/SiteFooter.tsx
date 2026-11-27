import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { CITIES } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-ink-100 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-ink-500">
              Discover free and paid school holiday activities, camps, events and experiences near you —
              personalised for your family.
            </p>
          </div>
          <FooterCol
            title="Discover"
            links={CITIES.map((c) => ({ href: `/school-holidays/${c.slug}`, label: `School Holidays in ${c.label}` }))}
          />
          <FooterCol
            title="For Families"
            links={[
              { href: "/explore", label: "Explore activities" },
              { href: "/signup", label: "Create an account" },
              { href: "/family", label: "My Family" },
            ]}
          />
          <FooterCol
            title="For Business"
            links={[
              { href: "/vendor/signup", label: "List an activity" },
              { href: "/vendor", label: "Vendor overview" },
              { href: "/vendor/dashboard", label: "Vendor dashboard" },
            ]}
          />
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-ink-100 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} YourSchoolHolidays.com. All activity listings are provided by third-party vendors.</p>
          <div className="flex gap-4">
            <Link href="/trust-and-safety" className="hover:text-ink-600">
              Trust &amp; Safety
            </Link>
            <Link href="/privacy" className="hover:text-ink-600">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-ink-500 hover:text-ink-800">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
