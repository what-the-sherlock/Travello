"use client";

import { Check, X } from "lucide-react";
import { useRef } from "react";
import type { Mcq } from "@/lib/learn";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

/**
 * One multiple-choice question. Options appear in `order` (shuffled per attempt) but answers are
 * stored as the original option index. A radiogroup: arrow keys move between options.
 * After submit (`reveal`) it shows what was right and wrong.
 */
export function McqCard({
  n,
  q,
  order,
  value,
  onChange,
  reveal,
}: {
  n: number;
  q: Mcq;
  order: number[];
  value: number | null;
  onChange: (option: number) => void;
  reveal: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelId = `q${n}-label`;

  const onKeyDown = (e: React.KeyboardEvent, pos: number) => {
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (pos + delta + order.length) % order.length;
    refs.current[next]?.focus();
    onChange(order[next]);
  };

  return (
    <div role="radiogroup" aria-labelledby={labelId} className="grid gap-3 sm:grid-cols-2">
      {order.map((opt, pos) => {
        const selected = value === opt;
        const correct = opt === q.answer;
        const state = !reveal ? (selected ? "selected" : "idle") : correct ? "correct" : selected ? "wrong" : "muted";
        // Roving tabindex: the selected option (or the first) is the tab stop
        const tabStop = value === null ? pos === 0 : selected;
        return (
          <button
            key={opt}
            ref={(el) => {
              refs.current[pos] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={reveal}
            tabIndex={tabStop ? 0 : -1}
            onClick={() => onChange(opt)}
            onKeyDown={(e) => onKeyDown(e, pos)}
            className={cn(
              "flex min-h-14 items-center gap-3 rounded-sm border-2 px-3 py-2.5 text-left transition-[color,background-color,border-color,transform] duration-150",
              !reveal && "active:scale-[0.97]",
              state === "selected" && "animate-pop",
              state === "idle" && "border-line bg-white hover:border-navy/40 hover:bg-tint",
              state === "selected" && "border-navy bg-navy text-white shadow-sm ring-2 ring-accent ring-offset-2",
              state === "correct" && "border-success bg-success/10 text-navy",
              state === "wrong" && "border-danger bg-danger/10 text-navy",
              state === "muted" && "border-line bg-white/60 text-navy/50",
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-colors",
                state === "idle" && "bg-tint text-navy",
                state === "selected" && "bg-white text-navy",
                state === "correct" && "bg-success text-white",
                state === "wrong" && "bg-danger text-white",
                state === "muted" && "bg-tint text-navy/50",
              )}
            >
              {state === "correct" ? (
                <Check size={16} strokeWidth={2.5} aria-hidden />
              ) : state === "wrong" ? (
                <X size={16} strokeWidth={2.5} aria-hidden />
              ) : (
                LETTERS[pos]
              )}
            </span>
            <span className={cn("leading-snug", state === "wrong" && "line-through decoration-danger/60")}>
              {q.options[opt]}
            </span>
            {reveal && (state === "correct" || state === "wrong") && (
              <span className="sr-only">
                {state === "wrong" ? " (your answer, wrong)" : selected ? " (your answer, correct)" : " (correct answer)"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
