// Server-only: builds the lean search index served at /search-index.json.
import type { Country } from "@/content/destinations";
import { destinations } from "@/content/destinations";
import { details } from "@/content/details";
import { regionHref, regions } from "@/content/regions";

export type SearchItem = {
  key: string;
  name: string;
  sub: string;
  href: string;
  country: Country;
  region: boolean;
  /** Lower-cased text the query is matched against */
  text: string;
};

// Learning regions first, then destinations (name, region, tag, categories and attraction names).
export function buildSearchIndex(): SearchItem[] {
  return [
    ...regions.map((r) => ({
      key: `region-${r.country}-${r.slug}`,
      name: r.name,
      sub: "Region · video + quiz",
      href: regionHref(r),
      country: r.country,
      region: true,
      text: [r.name, r.nameDe, r.covers, "region quiz video"].join(" ").toLowerCase(),
    })),
    ...destinations.map((d) => ({
      key: d.slug,
      name: d.name,
      sub: d.tag,
      href: `/${d.country}/${d.slug}`,
      country: d.country,
      region: false,
      text: [d.name, d.region, d.tag, ...d.categories, ...(details[d.slug]?.attractions ?? []).map((a) => a.name)]
        .join(" ")
        .toLowerCase(),
    })),
  ];
}
