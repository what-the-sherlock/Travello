"use client";

import { motion } from "motion/react";
import { CountryChooser } from "@/components/features/CountryChooser";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { WordReveal } from "@/components/ui/WordReveal";
import { reveal } from "@/lib/motion";

/** Home: the two big country boxes that start the learning flow. */
export function CountrySelect() {
  return (
    <section id="countries" className="bg-navy-night py-16 text-white md:py-14">
      <div className="container-page flex flex-col items-center gap-8 md:gap-10">
        <div className="flex max-w-[640px] flex-col items-center gap-4 text-center">
          <SectionLabel light>choose a country</SectionLabel>
          <WordReveal text="Where would you like to start?" className="text-h2 text-white" />
          <motion.p {...reveal(0.2)} className="text-lead text-white/85">
            Each country has five regions. Every region comes with its own video and a 10-question quiz.
          </motion.p>
        </div>
        <CountryChooser />
      </div>
    </section>
  );
}
