import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CountrySwitch, Flag } from "@/components/learn/CountrySwitch";
import { RegionGrid } from "@/components/learn/RegionGrid";
import { PageHero } from "@/components/ui/PageHero";
import { countries } from "@/content/countries";
import { regionsByCountry, toCard } from "@/content/regions";
import { isCountry } from "@/lib/data";

export const generateStaticParams = () => [{ country: "india" }, { country: "germany" }];
// Both countries are prerendered: let navigation wait for them.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[country]">): Promise<Metadata> {
  const { country } = await params;
  if (!isCountry(country)) return {};
  return {
    title: `${countries[country].name}: regions`,
    description: `Five regions of ${countries[country].name}, each with a lesson video and a 10-question quiz.`,
  };
}

export default async function CountryPage({ params }: PageProps<"/[country]">) {
  const { country } = await params;
  if (!isCountry(country)) notFound();
  const data = countries[country];

  return (
    <>
      <PageHero
        title={`Explore ${data.name}`}
        image={data.image}
        back={{ href: "/#countries", label: "Home" }}
        imageWrap={(img) => (
          <ViewTransition name={`country-${country}`} share="morph" default="none">
            {img}
          </ViewTransition>
        )}
      >
        <p className="mt-4 max-w-[520px] text-lead text-white/85">
          <Flag country={country} className="mr-2 h-4 align-[-2px]" />
          {data.blurb} Pick a region to watch its video and take the quiz.
        </p>
        <div className="mt-6">
          <CountrySwitch current={country} />
        </div>
      </PageHero>
      <section className="section-y bg-mist">
        <div className="container-page">
          <RegionGrid regions={regionsByCountry(country).map(toCard)} />
        </div>
      </section>
    </>
  );
}
