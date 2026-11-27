import type { MetadataRoute } from "next";
import { db } from "@/lib/server/jsonStore";
import { CITIES, CATEGORIES } from "@/lib/constants";

const BASE_URL = "https://www.yourschoolholidays.com";

// Activity listings change constantly — never freeze this at build time.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const activities = db().activities.filter((a) => a.status === "approved");
  const vendors = db().vendors.filter((v) => v.status === "approved");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/explore`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE_URL}/map`, changeFrequency: "daily", priority: 0.5 },
    { url: `${BASE_URL}/vendor`, changeFrequency: "weekly", priority: 0.6 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = CITIES.flatMap((c) => [
    { url: `${BASE_URL}/school-holidays/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 },
    ...CATEGORIES.map((cat) => ({ url: `${BASE_URL}/activities/${c.slug}/${cat.key}`, changeFrequency: "daily" as const, priority: 0.5 })),
  ]);

  const activityRoutes: MetadataRoute.Sitemap = activities.map((a) => ({
    url: `${BASE_URL}/activities/${a.citySlug}/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const vendorRoutes: MetadataRoute.Sitemap = vendors.map((v) => ({
    url: `${BASE_URL}/vendors/${v.slug}`,
    changeFrequency: "weekly",
    priority: 0.4,
  }));

  return [...staticRoutes, ...cityRoutes, ...activityRoutes, ...vendorRoutes];
}
