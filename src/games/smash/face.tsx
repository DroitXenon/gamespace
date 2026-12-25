import Image from "next/image";
import { faceUrl } from "./portraits";

/** Decorative: always shown next to the fighter's name. */
export function Face({ id, className = "" }: { id: string; className?: string }) {
  return (
    <Image
      src={faceUrl(id)}
      alt=""
      width={135}
      height={82}
      className={`aspect-[135/82] h-auto w-full rounded-lg bg-surface object-cover ${className}`}
    />
  );
}
