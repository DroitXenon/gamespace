import Image from "next/image";
import { faceUrl } from "./portraits";

/** Decorative: always shown next to the fighter's name. */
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
      src={faceUrl(id)}
      alt=""
      width={135}
      height={82}
      {...(early && { loading: "eager", fetchPriority: "low" })}
      className={`aspect-[135/82] h-auto w-full rounded-lg bg-surface object-cover ${className}`}
    />
  );
}
