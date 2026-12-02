import { ArrowLeft, ArrowRight, ChevronRight, PlayCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountrySwitch } from "@/components/learn/CountrySwitch";
import { Quiz } from "@/components/learn/Quiz";
import { RegionVideo } from "@/components/learn/RegionVideo";
import { HeroLink } from "@/components/ui/HeroLink";
import { PageHero } from "@/components/ui/PageHero";
import { countries } from "@/content/countries";
import { getRegion, regionHref, regions, regionsByCountry } from "@/content/regions";
import { countryName, isCountry } from "@/lib/data";

export const generateStaticParams = () => regions.map((r) => ({ country: r.country, region: r.slug }));
// Fully prerendered: let navigation wait for them.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[country]/regions/[region]">): Promise<Metadata> {
  const { country, region } = await params;
  const r = getRegion(country, region);
  if (!r || !isCountry(country)) return {};
  return {
    title: `${r.name}: video & quiz`,
    description: `Watch the ${r.name} lesson video and take a 10-question German quiz about ${r.covers}.`,
    alternates: { canonical: regionHref(r) },
  };
}

export default async function RegionPage({ params }: PageProps<"/[country]/regions/[region]">) {
  const { country, region } = await params;
  const r = getRegion(country, region);
  if (!r || !isCountry(country)) notFound();

  const siblings = regionsByCountry(country);
  const i = siblings.findIndex((s) => s.slug === r.slug);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const name = countryName(country);

  return (
    <>
      <PageHero title={r.name} image={r.image} back={{ href: `/${country}`, label: `All ${name} regions` }}>
        <p className="mt-3 text-lead text-white/85">{r.nameDe}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <nav aria-label="Breadcrumb" className="mr-2">
            <ol className="flex flex-wrap items-center gap-1.5 text-white/75">
              <li className="flex items-center gap-1.5">
                <Link prefetch href="/" className="hover:text-white">
                  Home
                </Link>
                <ChevronRight size={16} aria-hidden />
              </li>
              <li className="flex items-center gap-1.5">
                <HeroLink heroSrc={countries[country].image.src} href={`/${country}`} className="hover:text-white">
                  {name}
                </HeroLink>
                <ChevronRight size={16} aria-hidden />
              </li>
              <li aria-current="page" className="text-white">
                {r.name}
              </li>
            </ol>
          </nav>
          <CountrySwitch current={country} />
        </div>
        {r.image.credit && (
          <p className="mt-6 text-sm text-white/60">
            Photo: {r.image.credit}
            {r.image.license && `, ${r.image.license}`}
          </p>
        )}
      </PageHero>

      <section className="section-y bg-mist">
        <div className="container-page flex flex-col gap-16 md:gap-20">
          <div>
            <div className="mb-6 flex flex-col items-center gap-2 text-center">
              <p className="flex items-center gap-2 text-label tracking-wide text-navy/60 lowercase">
                <PlayCircle size={16} strokeWidth={1.5} aria-hidden />
                step 1 · watch
              </p>
              <h2 className="text-h2">{r.name} in video</h2>
              <p className="max-w-[620px] text-navy/70">Covers {r.covers}.</p>
            </div>
            <RegionVideo region={r} />
          </div>

          <Quiz
            region={r}
            allHref={`/${country}`}
            next={next ? { href: regionHref(next), name: next.name, image: next.image.src } : undefined}
          />

          <nav aria-label="Other regions" className="grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
            {prev ? (
              <HeroLink
                heroSrc={prev.image.src}
                href={regionHref(prev)}
                className="group flex min-h-20 items-center gap-4 rounded-card bg-white p-5 shadow-sm transition-shadow hover:shadow-lg"
              >
                <ArrowLeft size={22} strokeWidth={1.5} className="transition-transform group-hover:-translate-x-1" aria-hidden />
                <span>
                  <span className="block text-sm text-navy/60">Previous region</span>
                  <span className="font-serif text-h3">{prev.name}</span>
                </span>
              </HeroLink>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next ? (
              <HeroLink
                heroSrc={next.image.src}
                href={regionHref(next)}
                className="group flex min-h-20 items-center justify-end gap-4 rounded-card bg-white p-5 text-right shadow-sm transition-shadow hover:shadow-lg"
              >
                <span>
                  <span className="block text-sm text-navy/60">Next region</span>
                  <span className="font-serif text-h3">{next.name}</span>
                </span>
                <ArrowRight size={22} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </HeroLink>
            ) : (
              <HeroLink
                heroSrc={countries[country].image.src}
                href={`/${country}`}
                className="group flex min-h-20 items-center justify-end gap-4 rounded-card bg-navy p-5 text-right text-white shadow-sm transition-shadow hover:shadow-lg"
              >
                <span>
                  <span className="block text-sm text-white/70">That&rsquo;s all five</span>
                  <span className="font-serif text-h3">Back to {name} regions</span>
                </span>
                <ArrowRight size={22} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </HeroLink>
            )}
          </nav>
        </div>
      </section>
    </>
  );
}
