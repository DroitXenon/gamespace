import type { NextConfig } from "next";

// Every page is per-user, so Cache Components is left off on purpose.
const nextConfig: NextConfig = {
  images: {
    // Fighter art is loaded from Nintendo's Smash site, never stored in this repo.
    remotePatterns: [new URL("https://www.smashbros.com/assets_v2/img/fighter/**")],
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
