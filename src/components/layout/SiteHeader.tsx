"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";
import type { AppUser } from "@/lib/types/domain";

const PARENT_LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/map", label: "Map" },
  { href: "/saved", label: "Saved" },
  { href: "/family", label: "My Family" },
];

const MARKETING_LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/school-holidays/sydney", label: "School Holidays" },
  { href: "/vendor", label: "For Business" },
];

export function SiteHeader({ user }: { user: AppUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = user?.role === "parent" ? PARENT_LINKS : MARKETING_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium text-ink-600 transition-base hover:text-ink-900",
                  pathname === link.href && "text-brand-600"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <ButtonLink href="/vendor/signup" variant="ghost" size="sm">
                I&apos;m a Business
              </ButtonLink>
              <ButtonLink href="/login" variant="outline" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup" variant="primary" size="sm">
                Sign up
              </ButtonLink>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-700 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink-100 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="py-1.5 text-sm font-medium text-ink-700" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {user ? (
              <>
                <ButtonLink href="/account" variant="outline" size="sm">
                  My Account
                </ButtonLink>
                <form action="/api/auth/signout" method="post">
                  <Button variant="ghost" size="sm" className="w-full" type="submit">
                    Log out
                  </Button>
                </form>
              </>
            ) : (
              <>
                <ButtonLink href="/vendor/signup" variant="ghost" size="sm">
                  I&apos;m a Business
                </ButtonLink>
                <ButtonLink href="/login" variant="outline" size="sm">
                  Log in
                </ButtonLink>
                <ButtonLink href="/signup" variant="primary" size="sm">
                  Sign up
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function UserMenu({ user }: { user: AppUser }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full focus-ring">
        <Avatar name={user.fullName || user.email} size={36} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-20 w-56 rounded-xl border border-ink-100 bg-surface p-2 shadow-[var(--shadow-float)]">
            <div className="px-3 py-2 text-sm">
              <div className="font-semibold text-ink-900">{user.fullName || "Welcome"}</div>
              <div className="text-ink-500">{user.email}</div>
            </div>
            <div className="my-1 h-px bg-ink-100" />
            {user.role === "parent" && (
              <>
                <MenuLink href="/account">My Account</MenuLink>
                <MenuLink href="/family">My Family</MenuLink>
                <MenuLink href="/saved">Saved Activities</MenuLink>
              </>
            )}
            {user.role === "vendor" && <MenuLink href="/vendor/dashboard">Vendor Dashboard</MenuLink>}
            {user.role === "admin" && <MenuLink href="/admin">Admin Dashboard</MenuLink>}
            <form action="/api/auth/signout" method="post">
              <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm text-danger-500 hover:bg-danger-100">
                Log out
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

function MenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50">
      {children}
    </Link>
  );
}
