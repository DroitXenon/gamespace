"use client";

import Image from "next/image";
import { useState } from "react";
import { useSmashText } from "./t";
import type { Video } from "./videos";

/** Shows a still image until tapped, so YouTube's player only loads when wanted. */
function VideoCard({ id, title }: Video) {
  const t = useSmashText();
  const [playing, setPlaying] = useState(false);
  return (
    <li>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-surface">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="size-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={t("Play {title}", { title })}
            className="group size-full"
          >
            <Image
              decoding="sync"
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
            <span className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-ink transition-transform group-active:scale-95 motion-reduce:transform-none">
              <svg viewBox="0 0 24 24" aria-hidden className="ml-1 size-6 fill-ground">
                <path d="M6 4l14 8-14 8z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <p className="mt-2 font-semibold">{title}</p>
      <p className="text-sm text-muted">IzAwSmash</p>
    </li>
  );
}

export function VideoList({ videos }: { videos: Video[] }) {
  return (
    <ul className={`grid gap-6 ${videos.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {videos.map((video) => (
        <VideoCard key={video.id} {...video} />
      ))}
    </ul>
  );
}
