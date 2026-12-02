import { ArrowLeftRight } from "lucide-react";
import { HeroLink } from "@/components/ui/HeroLink";
import { countries } from "@/content/countries";
import type { Country } from "@/content/destinations";
import { cn } from "@/lib/utils";

/** Inline SVG flags (flag emoji don't render on Windows). Decorative. */
export function Flag({ country, className }: { country: Country; className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      aria-hidden
      className={cn("inline-block h-[0.75em] w-auto shrink-0 rounded-[3px] shadow-sm", className)}
    >
      {country === "india" ? (
        <>
          <rect width="30" height="20" fill="#fff" />
          <rect width="30" height="6.67" fill="#FF9933" />
          <rect y="13.33" width="30" height="6.67" fill="#138808" />
          <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth="0.7" />
          <circle cx="15" cy="10" r="0.6" fill="#000080" />
        </>
      ) : (
        <>
          <rect width="30" height="6.67" fill="#000" />
          <rect y="6.67" width="30" height="6.67" fill="#DD0000" />
          <rect y="13.33" width="30" height="6.67" fill="#FFCE00" />
        </>
      )}
    </svg>
  );
}

/** Glass pill linking to the other country's regions. */
export function CountrySwitch({ current }: { current: Country }) {
  const other: Country = current === "india" ? "germany" : "india";
  const name = other === "india" ? "India" : "Germany";
  return (
    <HeroLink
      heroSrc={countries[other].image.src}
      href={`/${other}`}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/55 px-4 text-[15px] text-navy-night backdrop-blur-[10px] transition-colors hover:bg-white/75"
    >
      <ArrowLeftRight size={16} strokeWidth={1.75} aria-hidden />
      Switch to {name}
      <Flag country={other} className="h-3.5" />
    </HeroLink>
  );
}
