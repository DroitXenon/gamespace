import type { NextConfig } from "next";

// Every page is per-user, so Cache Components is left off on purpose.
const nextConfig: NextConfig = {
  images: {
    // Fighter art and the tier list load from their owners' sites, never stored in this repo.
    remotePatterns: [
      new URL("https://assets.nintendo.com/image/upload/**"),
      new URL("https://www.smashbros.com/assets_v2/img/fighter/**"),
      new URL("https://cdn.prod.website-files.com/6480b362218da6dfefb3b670/**"),
    ],
    // The art never changes, so keep resized copies for the longest useful time.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
