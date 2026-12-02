import { About } from "@/components/home/About";
import { CountrySelect } from "@/components/home/CountrySelect";
import { Hero } from "@/components/home/Hero";

export default function Home() {
  return (
    <>
      <Hero />
      <CountrySelect />
      <About />
    </>
  );
}
