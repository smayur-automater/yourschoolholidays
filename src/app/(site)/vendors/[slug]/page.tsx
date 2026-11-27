import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVendorBySlug } from "@/lib/data/vendors";
import { getPublicVendorActivities } from "@/lib/data/activities";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { EmptyState } from "@/components/ui/States";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) return { title: "Vendor not found" };
  return { title: vendor.name, description: vendor.description };
}

export default async function VendorProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) notFound();

  const activities = await getPublicVendorActivities(vendor.id);
  const vendorSummary = { id: vendor.id, name: vendor.name, slug: vendor.slug, verified: vendor.verified, logoUrl: vendor.logoUrl };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-4">
        <Avatar name={vendor.name} src={vendor.logoUrl} size={64} />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-semibold text-ink-900">{vendor.name}</h1>
            {vendor.verified && <Badge variant="brand">✓ Verified vendor</Badge>}
          </div>
          <p className="text-sm text-ink-500">
            {vendor.location.suburb}, {vendor.location.city}
          </p>
        </div>
      </div>
      <p className="mt-5 max-w-2xl text-ink-700">{vendor.description}</p>
      {vendor.website && (
        <a href={vendor.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-brand-600 hover:underline">
          Visit website ↗
        </a>
      )}

      <h2 className="mt-10 font-display text-xl font-semibold text-ink-900">Activities by {vendor.name}</h2>
      <div className="mt-4">
        {activities.length === 0 ? (
          <EmptyState title="No activities listed yet" description="Check back soon." />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((a) => (
              <ActivityCard key={a.id} activity={{ ...a, vendor: vendorSummary }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
