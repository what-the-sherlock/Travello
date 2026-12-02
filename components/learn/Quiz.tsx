"use client";

import { Check, RotateCcw, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { PillButton } from "@/components/ui/Button";
import { QUIZ_TOTAL, regionId, type Region } from "@/lib/learn";
import { reveal as revealMotion, spring } from "@/lib/motion";
import { recordScore, useProgress } from "@/lib/progress";
import { answeredCount, emptyAnswers, firstUnanswered, scoreQuiz, shuffledOrder, type Answers, type Result } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { MatchingCard } from "./MatchingCard";
import { McqCard } from "./McqCard";
import { QuizResult } from "./QuizResult";

const itemId = (i: number) => `quiz-item-${i + 1}`;
const scrollToId = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });

/**
 * A region's 10-task quiz: 8 MCQs + 2 matching tasks, a sticky progress bar,
 * submit → result card + inline answer review, and retake (which reshuffles options).
 */
export function Quiz({
  region,
  next,
  allHref,
}: {
  region: Region;
  next?: { href: string; name: string; image: string };
  allHref: string;
}) {
  const { quiz } = region;
  const id = regionId(region);
  const [answers, setAnswers] = useState<Answers>(() => emptyAnswers(quiz));
  const [result, setResult] = useState<Result | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [nudge, setNudge] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const best = useProgress()[id];
  // Mount the 10 question cards right after the page appears, not as part of the click:
  // they sit below the video, and building them was ~half of the navigation's render time.
  const showQuestions = useDeferredValue(true, false);

  // Option orders, reshuffled for every attempt (seeded, so server and client agree)
  const orders = useMemo(
    () => ({
      mcq: quiz.mcq.map((_, i) => shuffledOrder(4, `${id}:${attempt}:mcq${i}`)),
      matching: quiz.matching.map((_, t) => shuffledOrder(4, `${id}:${attempt}:match${t}`)),
    }),
    [quiz, id, attempt],
  );

  const done = answeredCount(answers);
  const submitted = result !== null;
  const mcqCount = quiz.mcq.length;

  const submit = () => {
    const missing = firstUnanswered(answers);
    if (missing !== -1) {
      scrollToId(itemId(missing));
      setNudge(null);
      requestAnimationFrame(() => setNudge(missing));
      return;
    }
    const r = scoreQuiz(quiz, answers);
    setNewBest(recordScore(id, r.score) && best !== undefined);
    setResult(r);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const retake = () => {
    setAnswers(emptyAnswers(quiz));
    setResult(null);
    setNewBest(false);
    setNudge(null);
    setAttempt((a) => a + 1);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div ref={top} className="scroll-mt-[calc(var(--header-h)+16px)]">
      <motion.div {...revealMotion()} className="mb-8 flex flex-col gap-2">
        <p className="text-label tracking-wide text-navy/60 lowercase">quiz · {QUIZ_TOTAL} questions</p>
        <h2 className="text-h2">Test what you learned</h2>
        <p className="max-w-[620px] text-navy/70">
          Questions are in German. Answer all {QUIZ_TOTAL}, then press Submit to see your score.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={`result-${attempt}`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={spring.travelo}
            className="mb-10"
            aria-live="polite"
          >
            <QuizResult
              result={result}
              best={best}
              newBest={newBest}
              onRetake={retake}
              next={next}
              allHref={allHref}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!showQuestions ? (
        <QuizSkeleton />
      ) : (
        <>
          <ProgressBar
            answers={answers}
            done={done}
            mcqCount={mcqCount}
            result={result}
            onJump={(i) => scrollToId(itemId(i))}
          />

          <ol className="mt-6 flex flex-col gap-5">
            {quiz.mcq.map((q, i) => (
              <QuestionShell
                key={`${attempt}-mcq-${i}`}
                index={i}
                title={q.q}
                nudge={nudge === i}
                correct={result?.items[i]}
                answered={answers.mcq[i] !== null}
              >
                <McqCard
                  n={i + 1}
                  q={q}
                  order={orders.mcq[i]}
                  value={answers.mcq[i]}
                  reveal={submitted}
                  onChange={(opt) => setAnswers((a) => ({ ...a, mcq: a.mcq.map((x, j) => (j === i ? opt : x)) }))}
                />
              </QuestionShell>
            ))}
            {quiz.matching.map((task, t) => {
              const i = mcqCount + t;
              return (
                <QuestionShell
                  key={`${attempt}-match-${t}`}
                  index={i}
                  title={task.prompt}
                  kind="Matching · 1 point if all 4 pairs are right"
                  nudge={nudge === i}
                  correct={result?.items[i]}
                  answered={answers.matching[t].every((x) => x !== null)}
                >
                  <MatchingCard
                    task={task}
                    order={orders.matching[t]}
                    value={answers.matching[t]}
                    reveal={submitted}
                    pairs={result?.pairs[t]}
                    onChange={(nextPairs) =>
                      setAnswers((a) => ({ ...a, matching: a.matching.map((m, j) => (j === t ? nextPairs : m)) }))
                    }
                  />
                </QuestionShell>
              );
            })}
          </ol>

          {!submitted && (
            <div className="mt-10 flex flex-col items-center gap-3 rounded-card bg-white p-6 text-center shadow-sm md:flex-row md:justify-between md:text-left">
              <p className="text-navy/70" aria-live="polite">
                {done === QUIZ_TOTAL
                  ? "All questions answered. Ready when you are!"
                  : `${done} of ${QUIZ_TOTAL} answered. ${QUIZ_TOTAL - done} to go.`}
              </p>
              <PillButton
                onClick={submit}
                variant="dark"
                className={cn(done < QUIZ_TOTAL && "opacity-60")}
                icon={<Send size={18} strokeWidth={1.75} />}
              >
                {done === QUIZ_TOTAL ? "Submit answers" : `Submit (${done}/${QUIZ_TOTAL})`}
              </PillButton>
            </div>
          )}
          {submitted && (
            <div className="mt-10 flex justify-center">
              <PillButton
                onClick={retake}
                variant="dark"
                icon={<RotateCcw size={18} strokeWidth={1.75} className="transition-transform duration-450 ease-out group-hover:-rotate-180" />}
              >
                Retake quiz
              </PillButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Same footprint as the real quiz (progress bar + 10 cards), shown for a frame while it mounts. */
function QuizSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-5">
      <div className="h-[92px] rounded-card bg-white/70" />
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className={cn("rounded-card bg-white/70", i < 8 ? "h-[300px] sm:h-[230px]" : "h-[520px] md:h-[420px]")} />
      ))}
    </div>
  );
}

function QuestionShell({
  index,
  title,
  kind,
  nudge,
  correct,
  answered,
  children,
}: {
  index: number;
  title: string;
  kind?: string;
  nudge: boolean;
  correct?: boolean;
  answered: boolean;
  children: React.ReactNode;
}) {
  const reviewed = correct !== undefined;
  return (
    <motion.li
      id={itemId(index)}
      {...revealMotion()}
      className={cn(
        // content-visibility: the browser skips layout/paint for cards until they near the viewport
        "scroll-mt-40 rounded-card border-2 bg-white p-5 shadow-sm transition-colors duration-240 [contain-intrinsic-size:auto_360px] [content-visibility:auto] md:p-7",
        !reviewed && (answered ? "border-navy/15" : "border-transparent"),
        reviewed && (correct ? "border-success/50" : "border-danger/50"),
        nudge && "animate-shake border-accent",
      )}
    >
      <div className="mb-5 flex items-start gap-4">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full font-serif text-lg transition-colors duration-240",
            reviewed ? (correct ? "bg-success text-white" : "bg-danger text-white") : answered ? "bg-navy text-white" : "bg-tint text-navy",
          )}
        >
          {reviewed ? correct ? <Check size={18} strokeWidth={2.5} aria-hidden /> : <X size={18} strokeWidth={2.5} aria-hidden /> : index + 1}
        </span>
        <div className="pt-1.5">
          {kind && <p className="mb-1 text-sm text-navy/55">{kind}</p>}
          <h3 id={`q${index + 1}-label`} className="font-sans text-[1.15rem] leading-snug font-medium tracking-normal">
            <span className="sr-only">Question {index + 1}: </span>
            {title}
          </h3>
          {reviewed && <p className="sr-only">{correct ? "Correct" : "Incorrect"}</p>}
        </div>
      </div>
      {children}
    </motion.li>
  );
}

function ProgressBar({
  answers,
  done,
  mcqCount,
  result,
  onJump,
}: {
  answers: Answers;
  done: number;
  mcqCount: number;
  result: Result | null;
  onJump: (i: number) => void;
}) {
  const isDone = (i: number) =>
    i < mcqCount ? answers.mcq[i] !== null : answers.matching[i - mcqCount].every((x) => x !== null);

  return (
    <div className="sticky top-[var(--header-offset,var(--header-h))] z-20 -mx-4 border-b border-line bg-mist/95 px-4 py-3 backdrop-blur transition-[top] duration-240 ease-out md:mx-0 md:rounded-card md:border md:px-5">
      <div className="flex items-center gap-4">
        <p className="shrink-0 text-sm font-medium tabular-nums">
          {result ? (
            <>
              Score {result.score}/{QUIZ_TOTAL}
            </>
          ) : (
            <>
              {done}/{QUIZ_TOTAL} answered
            </>
          )}
        </p>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-tint">
          <motion.div
            className={cn("h-full rounded-full", result ? (result.passed ? "bg-success" : "bg-accent") : "bg-navy")}
            initial={false}
            animate={{ width: `${((result ? result.score : done) / QUIZ_TOTAL) * 100}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 22 }}
          />
        </div>
      </div>
      <ol className="mt-2.5 flex flex-wrap gap-1 sm:gap-1.5" aria-label="Jump to question">
        {Array.from({ length: QUIZ_TOTAL }, (_, i) => {
          const r = result?.items[i];
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-label={`Question ${i + 1}${r === undefined ? (isDone(i) ? ", answered" : ", not answered") : r ? ", correct" : ", incorrect"}`}
                className={cn(
                  "flex size-7 items-center justify-center rounded-full text-xs font-medium transition-[color,background-color,transform] duration-150 active:scale-90 sm:size-8 md:size-9",
                  isDone(i) && !result && "animate-pop",
                  r === true && "bg-success text-white",
                  r === false && "bg-danger text-white",
                  r === undefined && (isDone(i) ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-line hover:ring-navy/40"),
                )}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
