import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";

export function PriceTag({
  priceType,
  priceFrom,
  priceTo,
  className,
}: {
  priceType: "free" | "paid";
  priceFrom: number | null;
  priceTo: number | null;
  className?: string;
}) {
  const label = formatPrice(priceType, priceFrom, priceTo);
  return (
    <span
      className={cn(
        "text-sm font-bold",
        priceType === "free" ? "text-success-500" : "text-ink-900",
        className
      )}
    >
      {label}
    </span>
  );
}
