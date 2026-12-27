import type { NextConfig } from "next";

// Every page is per-user, so Cache Components is left off on purpose.
const nextConfig: NextConfig = {
  images: {
    // Fighter art, character icons and the tier list load from their owners' sites, never stored in this repo.
    remotePatterns: [
      new URL("https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Super_Smash_Bros_2018_logo.svg/**"),
      new URL("https://www.smashbros.com/assets_v2/img/fighter/**"),
      new URL("https://cdn.prod.website-files.com/6480b362218da6dfefb3b670/**"),
      new URL("https://oss.gstonegames.com/data_file/clocktower/**"),
      new URL("https://clocktower-wiki.gstonegames.com/images/**"),
    ],
    // The art never changes, so keep resized copies for a year.
    minimumCacheTTL: 60 * 60 * 24 * 365,
    // Making a resized copy is slow, so keep to a few widths that every screen shares.
    // `npm run warm-images` makes them all ahead of time.
    imageSizes: [128, 384],
    deviceSizes: [828, 1200, 1600],
  },
  // The poster of a game night reads these from disk.
  outputFileTracingIncludes: { "/invite/*/poster": ["./assets/fonts/*.ttf"] },
  // Links shared before game nights moved to /invite.
  redirects: async () => [
    { source: "/nights/:path*", destination: "/invite/:path*", permanent: true },
  ],
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
