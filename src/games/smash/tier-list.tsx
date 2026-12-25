import Image from "next/image";
import { tierListUrl } from "./portraits";

export function TierList() {
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold">Tier list</h2>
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
    </section>
  );
}
