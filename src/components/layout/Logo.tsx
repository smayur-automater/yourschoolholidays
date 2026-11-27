import Link from "next/link";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-lg font-semibold text-ink-900 ${className ?? ""}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-base text-white">
        🌤
      </span>
      <span>
        YourSchool<span className="text-accent-500">Holidays</span>
      </span>
    </Link>
  );
}
