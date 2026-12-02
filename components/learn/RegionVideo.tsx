"use client";

import { Clapperboard, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HERO_QUALITY, HERO_SIZES } from "@/lib/images";
import type { RegionCard } from "@/lib/learn";

/**
 * One region's lesson video. Lite YouTube embed: a poster first, the iframe (with YouTube's own
 * play/pause/volume/fullscreen controls) only after a click. Without a video id yet, a placeholder.
 *
 * Next.js (Cache Components) doesn't unmount a page you navigate away from: it hides it with
 * React's <Activity>, i.e. `display: none`, which does NOT stop media. So when this component is
 * hidden we unload the player (blanking the iframe stops sound at once, even if the player hadn't
 * finished loading) and remember where it was. Coming back shows the poster with "Resume from m:ss".
 */
/** YouTube iframe API handshake: after this, the player posts its state (incl. currentTime). */
const listen = (el: HTMLIFrameElement | null) =>
  el?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: "region-video" }), "*");

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function RegionVideo({ region }: { region: RegionCard }) {
  const [playing, setPlaying] = useState(false);
  // Sharp 1280px still first; YouTube serves a 120px grey stand-in when a video has none
  const [thumb, setThumb] = useState<"maxresdefault" | "hqdefault">("maxresdefault");
  const id = region.youtubeId;
  const frame = useRef<HTMLIFrameElement | null>(null);
  /** Container the player iframe is mounted into (see the layout effect) */
  const player = useRef<HTMLDivElement>(null);
  /** Last playback position the player reported, in seconds */
  const position = useRef(0);
  /** Where to start when the player is (re)opened */
  const [resumeAt, setResumeAt] = useState(0);

  // Track the playback position: with enablejsapi, after a "listening" handshake the player
  // posts infoDelivery messages that include currentTime.
  useEffect(() => {
    if (!playing) return;
    let heard = false;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      heard = true;
      try {
        const msg = JSON.parse(e.data);
        const t = msg?.info?.currentTime;
        if (typeof t === "number") position.current = t;
      } catch {}
    };
    window.addEventListener("message", onMessage);
    // The handshake is ignored until the player's script is ready, so repeat it until it answers
    let tries = 0;
    const handshake = window.setInterval(() => {
      if (heard || ++tries > 15) return window.clearInterval(handshake);
      listen(frame.current);
    }, 1000);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearInterval(handshake);
    };
  }, [playing]);

  // The player iframe is created and removed here, not rendered by React, so that hiding the page
  // can take it out of the DOM synchronously. (Changing its src instead would add a browser
  // history entry and break the Back button.) The cleanup runs when Activity hides this page,
  // and on unmount.
  useLayoutEffect(() => {
    const host = player.current;
    if (!playing || !id || !host) return;
    const el = document.createElement("iframe");
    // enablejsapi: the player reports its position (see the effect above)
    el.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1${resumeAt ? `&start=${resumeAt}` : ""}`;
    el.title = `${region.name} lesson video`;
    el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    el.allowFullscreen = true;
    el.className = "absolute inset-0 size-full";
    el.addEventListener("load", () => listen(el));
    host.appendChild(el);
    frame.current = el;
    return () => {
      el.remove(); // stops playback immediately, even if the player hadn't finished loading
      frame.current = null;
      setResumeAt(Math.max(0, Math.floor(position.current) - 2)); // back up a moment for context
      setPlaying(false);
    };
    // resumeAt is read once when the player opens; it must not recreate the player
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, id, region.name]);

  return (
    <div className="relative mx-auto aspect-video w-full max-w-[min(1040px,calc((100svh-var(--header-h)-160px)*16/9))] overflow-hidden rounded-card bg-navy-night shadow-lg">
      {/* The YouTube player is mounted in here while playing */}
      <div ref={player} className="absolute inset-0" hidden={!playing} />
      {id && playing ? null : (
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
              onClick={() => {
                position.current = resumeAt;
                setPlaying(true);
              }}
              aria-label={
                resumeAt
                  ? `Resume the ${region.name} lesson video from ${clock(resumeAt)}`
                  : `Play the ${region.name} lesson video`
              }
              className="group absolute inset-0 flex flex-col items-center justify-center gap-3"
            >
              <span className="flex size-20 items-center justify-center rounded-full bg-accent text-white shadow-lg transition-transform duration-240 ease-out group-hover:scale-110 group-active:scale-95 md:size-24">
                <Play size={34} strokeWidth={1.5} className="ml-1 fill-white" />
              </span>
              {resumeAt > 0 && (
                <span className="rounded-full bg-white/55 px-3.5 py-1.5 text-[15px] text-navy-night backdrop-blur-[10px]">
                  Resume from {clock(resumeAt)}
                </span>
              )}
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
