import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/vendor/dashboard", "/vendor/activities", "/vendor/profile", "/vendor/subscription", "/vendor/settings", "/vendor/analytics", "/admin", "/account", "/family", "/saved", "/api"],
      },
    ],
    sitemap: "https://www.yourschoolholidays.com/sitemap.xml",
  };
}
