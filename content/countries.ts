// Country cards data. Kept apart from destinations.ts so client components that only need
// this (home, About, country chooser) don't pull in ~100 generated places.
import type { Country } from "./destinations";

const img = (slug: string, alt: string) => ({ src: `/images/destinations/${slug}.webp`, alt });

/** regionCount must match content/regions.ts (checked by regions.ts at build time). */
export const countries: Record<Country, { name: string; blurb: string; image: { src: string; alt: string }; regionCount: number }> = {
  india: {
    name: "India",
    blurb: "Mughal monuments, sacred rivers, backwaters and Himalayan valleys.",
    image: img("agra", "The Taj Mahal at Agra"),
    regionCount: 5,
  },
  germany: {
    name: "Germany",
    blurb: "Fairytale castles, forested hills and cities rebuilt with character.",
    image: img("neuschwanstein", "Neuschwanstein Castle in Bavaria"),
    regionCount: 5,
  },
};
