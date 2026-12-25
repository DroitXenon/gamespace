import Image from "next/image";
import { tierListUrl } from "./portraits";

const SOURCE = "https://www.luminosity.gg/news/smash-ultimates-3rd-official-tier-list";

export function TierList() {
  return (
    <section>
      <h2 className="text-2xl font-bold">Tier list</h2>
      <p className="mt-1 mb-4 text-muted">LumiRank&apos;s third official list, February 2025.</p>
      <a href={tierListUrl} target="_blank" rel="noreferrer" className="block max-w-2xl">
        <Image
          decoding="sync"
          loading="eager"
          fetchPriority="low"
          src={tierListUrl}
          alt="LumiRank tier list. Steve, Sonic and Snake are at the top in S plus; Little Mac and Ganondorf are at the bottom in E. Opens full size."
          width={1000}
          height={1060}
          sizes="(min-width: 672px) 672px, 100vw"
          className="h-auto w-full rounded-xl"
        />
      </a>
      <a
        href={SOURCE}
        target="_blank"
        rel="noreferrer"
        className="mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
      >
        How it was made
      </a>
    </section>
  );
}
