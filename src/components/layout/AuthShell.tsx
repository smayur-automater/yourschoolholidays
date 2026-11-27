import { Logo } from "@/components/layout/Logo";

export function AuthShell({
  title,
  subtitle,
  children,
  width = "max-w-md",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  width?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-50/60 px-4 py-10">
      <Logo className="mb-8" />
      <div className={`w-full ${width} rounded-2xl border border-ink-100 bg-surface p-7 shadow-[var(--shadow-card)] sm:p-9`}>
        <h1 className="font-display text-2xl font-semibold text-ink-900">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
