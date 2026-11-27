import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { SaveButton } from "@/components/activity/SaveButton";
import { CATEGORY_MAP } from "@/lib/constants";
import { formatDateRange } from "@/lib/utils";
import type { ActivityWithVendor } from "@/lib/types/domain";

export function ActivityCard({ activity, saved = false }: { activity: ActivityWithVendor; saved?: boolean }) {
  const primaryImage = activity.images[0];
  const primaryCategory = CATEGORY_MAP.get(activity.categories[0]);
  const range = activity.dateRanges[0];

  return (
    <div className="group relative overflow-hidden rounded-[var(--radius-card)] border border-ink-100 bg-surface shadow-[var(--shadow-card)] transition-base hover:shadow-[var(--shadow-card-hover)]">
      <Link href={`/activities/${activity.citySlug}/${activity.slug}`} className="absolute inset-0 z-0" aria-label={activity.title} />
      <div className="relative h-44 w-full overflow-hidden bg-ink-100">
        {primaryImage && (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt}
            fill
            sizes="(min-width: 1024px) 320px, 100vw"
            className="object-cover transition-base group-hover:scale-[1.03]"
          />
        )}
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          {activity.featured && <Badge variant="accent">Trending</Badge>}
          {primaryCategory && (
            <Badge variant="neutral">
              {primaryCategory.emoji} {primaryCategory.label}
            </Badge>
          )}
        </div>
        <div className="absolute right-2.5 top-2.5 z-10">
          <SaveButton activityId={activity.id} initialSaved={saved} compact />
        </div>
      </div>
      <div className="relative z-0 space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-ink-900">{activity.title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
          <span>
            Ages {activity.ageMin}–{activity.ageMax}
          </span>
          <span aria-hidden>·</span>
          <span>{formatDateRange(range.startDate, range.endDate)}</span>
          {activity.distanceKm != null && (
            <>
              <span aria-hidden>·</span>
              <span>{activity.distanceKm} km away</span>
            </>
          )}
        </div>
        <div className="flex items-center justify-between pt-1">
          <PriceTag priceType={activity.priceType} priceFrom={activity.priceFrom} priceTo={activity.priceTo} />
          <span className="text-xs font-medium text-ink-500">{activity.location.suburb}</span>
        </div>
      </div>
    </div>
  );
}
