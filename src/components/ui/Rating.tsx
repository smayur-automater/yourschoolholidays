/** Renders nothing when no real rating exists — we never invent ratings. */
export function Rating({ value, count }: { value?: number | null; count?: number | null }) {
  if (value == null || count == null || count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink-800">
      <span aria-hidden>⭐</span>
      {value.toFixed(1)}
      <span className="font-normal text-ink-400">({count})</span>
    </span>
  );
}
