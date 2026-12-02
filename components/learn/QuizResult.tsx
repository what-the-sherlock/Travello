"use client";

import { ArrowRight, CheckCircle2, LayoutGrid, RotateCcw, Trophy, XCircle } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Link from "next/link";
import { HeroLink } from "@/components/ui/HeroLink";
import { useEffect } from "react";
import { PillButton } from "@/components/ui/Button";
import { PASS_MARK } from "@/lib/learn";
import type { Result } from "@/lib/quiz";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

function message(score: number, total: number) {
  if (score === total) return "Perfect score! Every answer was right.";
  if (score >= 8) return "Excellent work! You really know this region.";
  if (score >= PASS_MARK) return "Well done, you passed!";
  if (score >= 4) return "Almost there. Watch the video again and have another go.";
  return "Keep going! Watch the video once more, then retake the quiz.";
}

/** Score card shown right after submitting: ring, stats, pass/fail and next steps. */
export function QuizResult({
  result,
  best,
  newBest,
  onRetake,
  next,
  allHref,
}: {
  result: Result;
  best?: number;
  newBest: boolean;
  onRetake: () => void;
  next?: { href: string; name: string; image: string };
  allHref: string;
}) {
  const { score, total, percent, passed } = result;
  const reduce = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-panel bg-navy-night p-6 text-white shadow-lg md:p-10">
      {passed && !reduce && <Confetti />}

      <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-12">
        <ScoreRing score={score} total={total} passed={passed} />

        <div>
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...spring.snappy, delay: 0.5 }}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[15px] font-medium",
              passed ? "bg-success text-white" : "bg-white/15 text-white",
            )}
          >
            {passed ? <Trophy size={18} strokeWidth={1.75} aria-hidden /> : <RotateCcw size={16} strokeWidth={1.75} aria-hidden />}
            {passed ? "Passed" : "Not passed yet"}
          </motion.span>
          <h2 className="mt-4 text-h2 text-white">{message(score, total)}</h2>
          <p className="mt-2 text-white/70">
            Pass mark: {PASS_MARK}/{total}.{" "}
            {best !== undefined && (newBest ? "New personal best!" : `Your best: ${best}/${total}.`)}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Total questions" value={total} />
            <Stat label="Correct" value={score} icon={<CheckCircle2 size={16} className="text-success" aria-hidden />} />
            <Stat label="Incorrect" value={total - score} icon={<XCircle size={16} className="text-danger" aria-hidden />} />
            <Stat label="Percentage" value={`${percent}%`} />
          </dl>
        </div>
      </div>

      <div className="relative mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
        <PillButton
          variant="light"
          onClick={onRetake}
          icon={<RotateCcw size={18} strokeWidth={1.75} className="transition-transform duration-450 ease-out group-hover:-rotate-180" />}
        >
          Retake quiz
        </PillButton>
        {next && (
          <HeroLink
            heroSrc={next.image}
            href={next.href}
            className="inline-flex min-h-[53px] items-center gap-2 rounded-full border border-white/30 px-6 transition-colors hover:bg-white/10"
          >
            Next: {next.name}
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
          </HeroLink>
        )}
        <Link prefetch
          href={allHref}
          className="inline-flex min-h-[53px] items-center gap-2 rounded-full px-4 text-white/80 transition-colors hover:text-white sm:ml-auto"
        >
          <LayoutGrid size={18} strokeWidth={1.5} aria-hidden />
          All regions
        </Link>
      </div>
      <p className="relative mt-4 text-sm text-white/60">Scroll down to review your answers.</p>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number | string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-sm bg-white/8 px-4 py-3">
      <dt className="flex items-center gap-1.5 text-sm text-white/65">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 font-serif text-[1.75rem] leading-none">{value}</dd>
    </div>
  );
}

const R = 70;
const C = 2 * Math.PI * R;

function ScoreRing({ score, total, passed }: { score: number; total: number; passed: boolean }) {
  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => Math.round(v));
  const offset = useTransform(count, (v) => C * (1 - v / total));

  useEffect(() => {
    const controls = animate(count, score, { duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 });
    return () => controls.stop();
  }, [count, score]);

  return (
    <div className="relative mx-auto size-44 md:size-52" role="img" aria-label={`Score ${score} out of ${total}`}>
      <svg viewBox="0 0 160 160" className="size-full -rotate-90">
        <circle cx="80" cy="80" r={R} fill="none" stroke="currentColor" strokeWidth="12" className="text-white/12" />
        <motion.circle
          cx="80"
          cy="80"
          r={R}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={C}
          style={{ strokeDashoffset: offset }}
          className={passed ? "stroke-success" : "stroke-accent"}
        />
      </svg>
      <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="font-serif text-[3.5rem] leading-none tracking-[-0.04em]">
          <motion.span>{shown}</motion.span>
          <span className="text-white/50">/{total}</span>
        </p>
        <p className="mt-1 text-sm text-white/65">score</p>
      </div>
    </div>
  );
}

const COLORS = ["bg-accent", "bg-success", "bg-white", "bg-tint"];

/** A one-shot burst of small pieces from the top centre. Deterministic, so no hydration issues. */
function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 140 + ((i * 37) % 120);
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
            animate={{
              x: Math.cos(angle) * dist * 1.6,
              y: Math.sin(angle) * dist + 120,
              opacity: 0,
              rotate: (i % 2 ? 1 : -1) * (180 + i * 20),
              scale: 1,
            }}
            transition={{ duration: 1.6 + (i % 5) * 0.12, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
            className={cn(
              "absolute top-1/3 left-1/2 block",
              COLORS[i % COLORS.length],
              i % 3 ? "h-3 w-1.5 rounded-[2px]" : "size-2 rounded-full",
            )}
          />
        );
      })}
    </div>
  );
}
