import { PASS_MARK, QUIZ_TOTAL, type Quiz } from "@/content/regions";

/** Answers: chosen option index per MCQ, chosen choice index per matching term. */
export type Answers = {
  mcq: (number | null)[];
  matching: (number | null)[][];
};

export const emptyAnswers = (quiz: Quiz): Answers => ({
  mcq: quiz.mcq.map(() => null),
  matching: quiz.matching.map((m) => m.terms.map(() => null)),
});

/** Items (out of 10) the user has fully answered. */
export function answeredCount(a: Answers) {
  return a.mcq.filter((x) => x !== null).length + a.matching.filter((m) => m.every((x) => x !== null)).length;
}

/** Index (0–9) of the first item that still needs an answer, or -1. */
export function firstUnanswered(a: Answers) {
  const m = a.mcq.findIndex((x) => x === null);
  if (m !== -1) return m;
  const t = a.matching.findIndex((p) => p.some((x) => x === null));
  return t === -1 ? -1 : a.mcq.length + t;
}

export type Result = {
  /** Per item (10): correct or not */
  items: boolean[];
  /** Per matching task: per pair correct */
  pairs: boolean[][];
  score: number;
  total: number;
  percent: number;
  passed: boolean;
};

/** 1 point per correct MCQ; 1 point per matching task only when all 4 pairs are right. */
export function scoreQuiz(quiz: Quiz, a: Answers): Result {
  const mcq = quiz.mcq.map((q, i) => a.mcq[i] === q.answer);
  const pairs = quiz.matching.map((m, t) => m.key.map((k, i) => a.matching[t]?.[i] === k));
  const items = [...mcq, ...pairs.map((p) => p.every(Boolean))];
  const score = items.filter(Boolean).length;
  return {
    items,
    pairs,
    score,
    total: QUIZ_TOTAL,
    percent: Math.round((score / QUIZ_TOTAL) * 100),
    passed: score >= PASS_MARK,
  };
}

/** Small deterministic PRNG so server and client agree on the shuffle for a given attempt. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A shuffled order of indices 0..n-1, stable for the same seed string. */
export function shuffledOrder(n: number, seed: string): number[] {
  const rand = mulberry32(hash(seed));
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
