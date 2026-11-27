import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, LabelHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-medium text-ink-800", className)} {...props} />;
}

interface FieldProps {
  error?: string;
  hint?: string;
}

export function Input({ className, error, hint, ...props }: InputHTMLAttributes<HTMLInputElement> & FieldProps) {
  return (
    <div>
      <input
        className={cn(
          "h-11 w-full rounded-[var(--radius-control)] border border-ink-200 bg-surface px-3.5 text-sm text-ink-900 placeholder:text-ink-400 transition-base focus-ring focus:border-brand-400",
          error && "border-danger-500",
          className
        )}
        {...props}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-danger-500">{error}</p>}
    </div>
  );
}

export function Textarea({
  className,
  error,
  hint,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps) {
  return (
    <div>
      <textarea
        className={cn(
          "w-full rounded-[var(--radius-control)] border border-ink-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-base focus-ring focus:border-brand-400",
          error && "border-danger-500",
          className
        )}
        {...props}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-danger-500">{error}</p>}
    </div>
  );
}

export function Select({
  className,
  error,
  hint,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & FieldProps) {
  return (
    <div>
      <select
        className={cn(
          "h-11 w-full rounded-[var(--radius-control)] border border-ink-200 bg-surface px-3.5 text-sm text-ink-900 transition-base focus-ring focus:border-brand-400",
          error && "border-danger-500",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-danger-500">{error}</p>}
    </div>
  );
}
