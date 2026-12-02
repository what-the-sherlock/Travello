"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import type { ComponentProps, FocusEvent, PointerEvent, TouchEvent } from "react";
import { preload } from "react-dom";
import { HERO_QUALITY, HERO_SIZES } from "@/lib/images";

const warmed = new Set<string>();

/**
 * Start downloading a page's hero image before navigating there. Uses the same
 * src/srcset/sizes/quality as PageHero, so the browser reuses the download.
 */
export function preloadHero(src: string) {
  if (warmed.has(src) || src.startsWith("http")) return;
  warmed.add(src);
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: HERO_SIZES, quality: HERO_QUALITY });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
}

/**
 * A prefetching Link that also preloads the destination's hero image on intent
 * (hover, keyboard focus or touch start), so the next page shows up with its image.
 */
export function HeroLink({
  heroSrc,
  onPointerEnter,
  onFocus,
  onTouchStart,
  ...props
}: ComponentProps<typeof Link> & { heroSrc: string }) {
  return (
    <Link
      prefetch
      {...props}
      onPointerEnter={(e: PointerEvent<HTMLAnchorElement>) => {
        preloadHero(heroSrc);
        onPointerEnter?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        preloadHero(heroSrc);
        onFocus?.(e);
      }}
      onTouchStart={(e: TouchEvent<HTMLAnchorElement>) => {
        preloadHero(heroSrc);
        onTouchStart?.(e);
      }}
    />
  );
}
