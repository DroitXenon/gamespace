import Image from "next/image";

/** Decorative: always show the member's name next to it. Set size and text size in className. */
export function Avatar({ name, url, className }: { name: string; url: string | null; className: string }) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-rule font-bold ${className}`}
    >
      {url ? (
        // Pictures are already small squares, so there is nothing to resize.
        <Image decoding="sync" src={url} alt="" fill unoptimized className="object-cover" />
      ) : (
        [...name][0]?.toUpperCase()
      )}
    </span>
  );
}
