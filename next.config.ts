import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Seed/demo activity photos are locally-generated SVGs (see
    // /api/placeholder) so the app never depends on an external image CDN.
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    localPatterns: [{ pathname: "/api/placeholder" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
