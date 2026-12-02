"use client";

import { Clapperboard, Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { HERO_QUALITY, HERO_SIZES } from "@/lib/images";
import type { RegionCard } from "@/lib/learn";

/**
 * One region's lesson video. Lite YouTube embed: a poster first, the iframe (with YouTube's own
 * play/pause/volume/fullscreen controls) only after a click. Without a video id yet, a placeholder.
 */
export function RegionVideo({ region }: { region: RegionCard }) {
  const [playing, setPlaying] = useState(false);
  // Sharp 1280px still first; YouTube serves a 120px grey stand-in when a video has none
  const [thumb, setThumb] = useState<"maxresdefault" | "hqdefault">("maxresdefault");
  const id = region.youtubeId;

  return (
    <div className="relative mx-auto aspect-video w-full max-w-[min(1040px,calc((100svh-var(--header-h)-160px)*16/9))] overflow-hidden rounded-card bg-navy-night shadow-lg">
      {id && playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          title={`${region.name} lesson video`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <>
          <Image
            src={id ? `https://i.ytimg.com/vi/${id}/${thumb}.jpg` : region.image.src}
            alt=""
            fill
            // Same sizes + quality as the PageHero above → the browser reuses the hero download
            sizes={HERO_SIZES}
            quality={HERO_QUALITY}
            unoptimized={id ? true : region.image.src.startsWith("http")}
            onLoad={(e) => id && thumb === "maxresdefault" && e.currentTarget.naturalWidth <= 120 && setThumb("hqdefault")}
            onError={() => id && setThumb("hqdefault")}
            className="object-cover"
          />
          <span className="absolute inset-0 bg-navy-night/45" />
          {id ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play the ${region.name} lesson video`}
              className="group absolute inset-0 flex items-center justify-center"
            >
              <span className="flex size-20 items-center justify-center rounded-full bg-accent text-white shadow-lg transition-transform duration-240 ease-out group-hover:scale-110 group-active:scale-95 md:size-24">
                <Play size={34} strokeWidth={1.5} className="ml-1 fill-white" />
              </span>
            </button>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
              <span className="flex size-16 items-center justify-center rounded-full bg-white/15 backdrop-blur-[10px]">
                <Clapperboard size={28} strokeWidth={1.5} aria-hidden />
              </span>
              <p className="font-serif text-h3">Video coming soon</p>
              <p className="max-w-[380px] text-white/80">
                The {region.name} lesson video is being added. You can already try the quiz below.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
