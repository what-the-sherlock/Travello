"use client";

import { CheckCircle2, PlayCircle, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { HeroLink } from "@/components/ui/HeroLink";
import { PASS_MARK, QUIZ_TOTAL, regionHref, regionId, type RegionCard as Region } from "@/lib/learn";
import { reveal, staggerDelay } from "@/lib/motion";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** The five region cards on a country page, with each region's best quiz score. */
export function RegionGrid({ regions }: { regions: Region[] }) {
  const progress = useProgress();
  const passed = regions.filter((r) => (progress[regionId(r)] ?? -1) >= PASS_MARK).length;

  return (
    <div className="flex flex-col gap-10">
      <motion.div {...reveal()} className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-h2">Choose a region</h2>
          <p className="mt-2 max-w-[520px] text-navy/70">
            Each region has its own video and a 10-question quiz. Watch, answer, and see how you did.
          </p>
        </div>
        <div className="w-full sm:w-64" aria-live="polite">
          <p className="mb-2 flex justify-between text-sm text-navy/70">
            <span>Your progress</span>
            <span className="font-medium text-navy">
              {passed} of {regions.length} passed
            </span>
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-tint">
            <motion.div
              className="h-full rounded-full bg-success"
              initial={false}
              animate={{ width: `${(passed / regions.length) * 100}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
        </div>
      </motion.div>

      {/* 5 cards: 1 col → 2 cols → 6-col bento (3 on top, 2 wider below) */}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {regions.map((r, i) => (
          <motion.li
            key={r.slug}
            {...reveal(staggerDelay(i))}
            className={cn(i < 3 ? "lg:col-span-2" : "lg:col-span-3", i === 4 && "sm:col-span-2 lg:col-span-3")}
          >
            <RegionCard region={r} index={i} best={progress[regionId(r)]} wide={i >= 3} />
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function RegionCard({ region, index, best, wide }: { region: Region; index: number; best?: number; wide: boolean }) {
  const remote = region.image.src.startsWith("http");
  return (
    <HeroLink heroSrc={region.image.src} href={regionHref(region)} className="group block h-full">
      <div
        className={cn(
          "relative overflow-hidden rounded-card bg-navy-night shadow-sm transition-shadow duration-240 group-hover:shadow-lg",
          wide ? "aspect-[4/3] lg:aspect-[16/9]" : "aspect-[4/3] lg:aspect-[4/5]",
        )}
      >
        <Image
          src={region.image.src}
          alt={region.image.alt}
          fill
          unoptimized={remote}
          sizes={wide ? "(min-width: 1024px) 640px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"}
          className="object-cover transition-transform duration-450 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-navy-night/90 via-navy-night/25 to-transparent" />

        <span className="absolute top-4 left-4 flex size-11 items-center justify-center rounded-full bg-white/55 font-serif text-lg text-navy-night backdrop-blur-[10px]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="absolute top-4 right-4">
          <ProgressBadge best={best} />
        </span>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
          <p className="text-sm text-white/70">{region.nameDe}</p>
          <h3 className="mt-1 text-h3 text-white">{region.name}</h3>
          <p className="mt-2 line-clamp-2 text-[15px] text-white/75">{region.covers}</p>
          <p className="mt-4 inline-flex items-center gap-2 text-[15px] text-white/90">
            <PlayCircle size={18} strokeWidth={1.5} aria-hidden />
            Video + 10 questions
          </p>
        </div>
      </div>
    </HeroLink>
  );
}

function ProgressBadge({ best }: { best?: number }) {
  if (best === undefined) {
    return (
      <span className="rounded-full bg-white/55 px-3 py-1.5 text-sm text-navy-night backdrop-blur-[10px]">
        Not started
      </span>
    );
  }
  const passed = best >= PASS_MARK;
  return (
    <motion.span
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className={cn(
        "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-white shadow-sm",
        passed ? "bg-success" : "bg-navy",
      )}
    >
      {passed ? (
        <CheckCircle2 size={16} strokeWidth={2} aria-hidden />
      ) : (
        <RotateCcw size={14} strokeWidth={2} aria-hidden />
      )}
      Best {best}/{QUIZ_TOTAL}
      <span className="sr-only">{passed ? ", passed" : ", not passed yet"}</span>
    </motion.span>
  );
}
