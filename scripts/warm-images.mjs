// Makes the resized Smash and Clocktower pictures ahead of time, so no visitor waits for them.
// Run after a deploy that changes the pictures or their widths: npm run warm-images
import { ICONS } from "../src/games/clocktower/icons.ts";
import { bodyUrl, coverUrl, faceUrl, tierListUrl } from "../src/games/smash/portraits.ts";
import { fighters } from "../src/games/smash/roster.ts";

const site = process.argv[2] ?? "https://gamespace-eta.vercel.app";
const AT_ONCE = 6;

// Widths from next.config.ts that phones and laptops ask for.
const wanted = [
  ...[828, 1200, 1600].map((width) => [coverUrl, width]),
  ...[828, 1200].map((width) => [tierListUrl, width]),
  ...fighters.map(({ id }) => [faceUrl(id), 384]),
  ...fighters.map(({ id }) => [bodyUrl(id), 828]),
  ...[...ICONS.values()].map((url) => [url, 128]),
];
// Some fighters share a picture.
const urls = [
  ...new Set(wanted.map(([url, w]) => `${site}/_next/image?${new URLSearchParams({ url, w, q: 75 })}`)),
];

const total = urls.length;
let made = 0;
const failed = [];

async function worker() {
  for (let url = urls.pop(); url; url = urls.pop()) {
    try {
      const response = await fetch(url, {
        headers: { accept: "image/webp,*/*" },
        signal: AbortSignal.timeout(30_000),
      });
      await response.arrayBuffer();
      if (!response.ok) failed.push(`${response.status} ${url}`);
      else if (response.headers.get("x-vercel-cache") !== "HIT") made++;
    } catch (error) {
      failed.push(`${error.message} ${url}`);
    }
  }
}

await Promise.all(Array.from({ length: AT_ONCE }, worker));
console.log(`${total} pictures: ${made} made now, ${total - made - failed.length} ready already.`);
if (failed.length) {
  console.error(`${failed.length} failed:\n${failed.join("\n")}`);
  process.exit(1);
}
