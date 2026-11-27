"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
}

export function DashboardShell({
  navItems,
  badge,
  children,
}: {
  navItems: NavItem[];
  badge: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-ink-50/40">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-ink-100 bg-surface p-4 lg:flex">
        <Logo />
        <span className="mt-2 inline-flex w-fit items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
          {badge}
        </span>
        <nav className="mt-6 flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-base",
                  active ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50"
                )}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="mb-2 text-xs text-ink-400 hover:text-ink-600">
          ← Back to site
        </Link>
        <form action="/api/auth/signout" method="post">
          <Button variant="outline" size="sm" className="w-full" type="submit">
            Log out
          </Button>
        </form>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-ink-100 bg-surface px-4 py-3 lg:hidden">
          <Logo />
          <form action="/api/auth/signout" method="post">
            <Button variant="outline" size="sm" type="submit">
              Log out
            </Button>
          </form>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-ink-100 bg-surface px-2 py-2 lg:hidden">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-2 text-sm font-medium",
                  active ? "bg-brand-50 text-brand-700" : "text-ink-600"
                )}
              >
                {item.icon} {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
