"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Matching } from "@/content/regions";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

type Pending = { side: "term" | "choice"; idx: number } | null;

/**
 * Matching task: tap an item on one side, then its partner on the other to pair them.
 * Tapping a paired item unpairs it and selects it again, so a pair can be changed in two taps.
 * `value[i]` = original choice index paired with term i. Choices are shown in `order`.
 */
export function MatchingCard({
  task,
  order,
  value,
  onChange,
  reveal,
  pairs,
}: {
  task: Matching;
  order: number[];
  value: (number | null)[];
  onChange: (next: (number | null)[]) => void;
  reveal: boolean;
  /** Per-term correctness, after submit */
  pairs?: boolean[];
}) {
  const [pending, setPending] = useState<Pending>(null);
  const letterOf = (choice: number) => LETTERS[order.indexOf(choice)];
  const termOf = (choice: number) => value.indexOf(choice);

  const pair = (term: number, choice: number) => {
    // A choice can only belong to one term
    const next = value.map((c) => (c === choice ? null : c));
    next[term] = choice;
    onChange(next);
    setPending(null);
  };

  const clickTerm = (t: number) => {
    if (pending?.side === "choice") return pair(t, pending.idx);
    if (value[t] !== null) {
      const next = [...value];
      next[t] = null;
      onChange(next);
    }
    setPending(pending?.side === "term" && pending.idx === t ? null : { side: "term", idx: t });
  };

  const clickChoice = (c: number) => {
    if (pending?.side === "term") return pair(pending.idx, c);
    const t = termOf(c);
    if (t !== -1) {
      const next = [...value];
      next[t] = null;
      onChange(next);
    }
    setPending(pending?.side === "choice" && pending.idx === c ? null : { side: "choice", idx: c });
  };

  if (reveal) {
    return (
      <ul className="flex flex-col gap-2.5">
        {task.terms.map((term, t) => {
          const ok = pairs?.[t];
          const chosen = value[t];
          return (
            <li
              key={term}
              className={cn(
                "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border-2 px-3 py-2.5",
                ok ? "border-success bg-success/10" : "border-danger bg-danger/10",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-white",
                  ok ? "bg-success" : "bg-danger",
                )}
              >
                {ok ? <Check size={16} strokeWidth={2.5} aria-hidden /> : <X size={16} strokeWidth={2.5} aria-hidden />}
              </span>
              <span className="font-medium">{term}</span>
              <ArrowRight size={16} strokeWidth={1.5} className="text-navy/50" aria-hidden />
              <span className={cn(!ok && "line-through decoration-danger/60")}>
                {chosen !== null ? task.choices[chosen] : "—"}
              </span>
              {!ok && (
                <span className="basis-full pl-11 text-[15px] text-success sm:basis-auto sm:pl-0">
                  Correct: {task.choices[task.key[t]]}
                </span>
              )}
              <span className="sr-only">{ok ? "correct" : "wrong"}</span>
            </li>
          );
        })}
      </ul>
    );
  }

  const hint = pending
    ? pending.side === "term"
      ? `Now tap the answer for “${task.terms[pending.idx]}”`
      : `Now tap the term for “${task.choices[pending.idx]}”`
    : "Tap a term, then its matching answer.";

  return (
    <div>
      <p className="mb-4 text-[15px] text-navy/60" aria-live="polite">
        {hint}
      </p>
      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        <div>
          <p className="mb-2 text-label tracking-wide text-navy/50 uppercase">Begriffe</p>
          <ul className="flex flex-col gap-2.5">
            {task.terms.map((term, t) => {
              const chosen = value[t];
              const active = pending?.side === "term" && pending.idx === t;
              return (
                <li key={term}>
                  <Item
                    active={active}
                    paired={chosen !== null}
                    onClick={() => clickTerm(t)}
                    badge={String(t + 1)}
                    label={term}
                    tag={chosen !== null ? letterOf(chosen) : undefined}
                    ariaLabel={`${term}${chosen !== null ? `, paired with ${task.choices[chosen]}` : ", not paired"}`}
                  />
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-label tracking-wide text-navy/50 uppercase">Antworten</p>
          <ul className="flex flex-col gap-2.5">
            {order.map((c, pos) => {
              const t = termOf(c);
              const active = pending?.side === "choice" && pending.idx === c;
              return (
                <li key={c}>
                  <Item
                    active={active}
                    paired={t !== -1}
                    onClick={() => clickChoice(c)}
                    badge={LETTERS[pos]}
                    label={task.choices[c]}
                    tag={t !== -1 ? String(t + 1) : undefined}
                    ariaLabel={`${task.choices[c]}${t !== -1 ? `, paired with ${task.terms[t]}` : ", not paired"}`}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Item({
  active,
  paired,
  onClick,
  badge,
  label,
  tag,
  ariaLabel,
}: {
  active: boolean;
  paired: boolean;
  onClick: () => void;
  badge: string;
  label: string;
  tag?: string;
  ariaLabel: string;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      transition={spring.snappy}
      className={cn(
        "flex min-h-14 w-full items-center gap-3 rounded-sm border-2 px-3 py-2.5 text-left transition-colors duration-150",
        active && "border-accent bg-white shadow-sm ring-2 ring-accent/30",
        !active && paired && "border-navy bg-navy text-white",
        !active && !paired && "border-line bg-white hover:border-navy/40 hover:bg-tint",
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium",
          paired && !active ? "bg-white text-navy" : "bg-tint text-navy",
        )}
      >
        {badge}
      </span>
      <span className="flex-1 leading-snug">{label}</span>
      <AnimatePresence>
        {tag && (
          <motion.span
            key={tag}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={spring.snappy}
            className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 text-sm font-medium text-white"
          >
            <ArrowRight size={14} strokeWidth={2} aria-hidden />
            {tag}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
