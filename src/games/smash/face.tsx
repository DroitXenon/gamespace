import Image from "next/image";
import { faceUrl } from "./portraits";

/**
 * Decorative: always shown next to the fighter's name. Every picture on the site uses sync decoding,
 * so it is drawn with its page: async ones can blink when an iPhone swipes back.
 */
export function Face({
  id,
  className = "",
  early = false,
}: {
  id: string;
  className?: string;
  /** Loads before it is scrolled to, after everything more important. */
  early?: boolean;
}) {
  return (
    <Image
      decoding="sync"
      src={faceUrl(id)}
      alt=""
      width={135}
      height={82}
      {...(early && { loading: "eager", fetchPriority: "low" })}
      className={`aspect-[135/82] h-auto w-full rounded-lg bg-surface object-cover ${className}`}
    />
  );
}
