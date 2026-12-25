import type { NextConfig } from "next";

// Every page is per-user, so Cache Components is left off on purpose.
const nextConfig: NextConfig = {
  images: {
    // Fighter art and the tier list load from their owners' sites, never stored in this repo.
    remotePatterns: [
      new URL("https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Super_Smash_Bros_2018_logo.svg/**"),
      new URL("https://www.smashbros.com/assets_v2/img/fighter/**"),
      new URL("https://cdn.prod.website-files.com/6480b362218da6dfefb3b670/**"),
    ],
    // The art never changes, so keep resized copies for a year.
    minimumCacheTTL: 60 * 60 * 24 * 365,
    // Making a resized copy is slow, so keep to a few widths that every screen shares.
    // `npm run warm-images` makes them all ahead of time.
    imageSizes: [384],
    deviceSizes: [828, 1200, 1600],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
