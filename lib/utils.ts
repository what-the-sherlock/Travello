export const isRemote = (src: string) => src.startsWith("http");

// Widths Wikimedia pre-renders and caches; other widths return an error page.
const WIKI_STEPS = [500, 960, 1280, 1920];

/**
 * For remote Wikimedia thumbnails (served unoptimized), ask Commons for the smallest standard
 * width that covers `width`, instead of the 1920px original. Other URLs are returned unchanged.
 */
export function wikiThumb(src: string, width: number) {
  if (!src.includes("wikimedia.org/") || !src.includes("/thumb/")) return src;
  const step = WIKI_STEPS.find((w) => w >= width) ?? WIKI_STEPS[WIKI_STEPS.length - 1];
  return src.replace(/\/\d+px-/, `/${step}px-`).replace(/\?utm_[^#]*$/, "");
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
