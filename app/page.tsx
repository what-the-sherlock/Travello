import { About } from "@/components/home/About";
import { CountrySelect } from "@/components/home/CountrySelect";
import { Hero } from "@/components/home/Hero";
import { featured } from "@/content/destinations";

// Only the fields the hero slideshow shows, so the client bundle doesn't carry all destinations.
const heroCards = featured.map(({ slug, country, name, region, image }) => ({
  slug,
  country,
  name,
  region,
  image: { src: image.src, alt: image.alt },
}));

export default function Home() {
  return (
    <>
      <Hero cards={heroCards} />
      <CountrySelect />
      <About />
    </>
  );
}
