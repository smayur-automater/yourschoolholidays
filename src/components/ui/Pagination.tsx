import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <PageLink href={buildHref(Math.max(1, page - 1))} disabled={page === 1}>
        ← Prev
      </PageLink>
      {pages.map((p, idx) => (
        <span key={p} className="flex items-center gap-1.5">
          {idx > 0 && pages[idx - 1] !== p - 1 && <span className="px-1 text-ink-400">…</span>}
          <Link
            href={buildHref(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "flex h-9 min-w-9 items-center justify-center rounded-[var(--radius-control)] px-2 text-sm font-medium transition-base",
              p === page ? "bg-brand-500 text-white" : "text-ink-600 hover:bg-ink-100"
            )}
          >
            {p}
          </Link>
        </span>
      ))}
      <PageLink href={buildHref(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
        Next →
      </PageLink>
    </nav>
  );
}

function PageLink({ href, disabled, children }: { href: string; disabled?: boolean; children: React.ReactNode }) {
  if (disabled) {
    return (
      <span className="flex h-9 items-center justify-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-ink-300">
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className="flex h-9 items-center justify-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-ink-600 hover:bg-ink-100"
    >
      {children}
    </Link>
  );
}
