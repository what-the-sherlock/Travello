// Lightweight learning-flow types, constants and helpers.
// Client components import from here, never from content/regions.ts (which holds all 100 questions).
import type { Country, Photo } from "@/content/destinations";

export type Mcq = { q: string; options: [string, string, string, string]; answer: number };
export type Matching = {
  prompt: string;
  terms: [string, string, string, string];
  choices: [string, string, string, string];
  /** key[i] = index into `choices` that matches terms[i] */
  key: [number, number, number, number];
};
export type Quiz = { mcq: Mcq[]; matching: [Matching, Matching] };

export type Region = {
  slug: string;
  country: Country;
  name: string;
  nameDe: string;
  /** States / focus covered, from the PDF subtitle */
  covers: string;
  image: Photo;
  /** YouTube video id (unlisted upload). Missing → "video coming soon". */
  youtubeId?: string;
  quiz: Quiz;
};

export const PASS_MARK = 6;
export const QUIZ_TOTAL = 10;

/** A region without its quiz: what cards and links need. */
export type RegionCard = Omit<Region, "quiz">;

export const regionId = (r: Pick<Region, "country" | "slug">) => `${r.country}/${r.slug}`;
export const regionHref = (r: Pick<Region, "country" | "slug">) => `/${r.country}/regions/${r.slug}`;
