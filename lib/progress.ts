"use client";

import { useSyncExternalStore } from "react";

// Best quiz score per region ("india/north" → 8), kept in localStorage.
// Same tiny external-store pattern as lib/favorites.ts.
const KEY = "ige-quiz-progress";
type Scores = Record<string, number>;
const EMPTY: Scores = {};
let scores: Scores = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    scores = parsed && typeof parsed === "object" ? parsed : EMPTY;
  } catch {
    scores = EMPTY;
  }
}

/** Record a finished attempt; only keeps the best score. Returns true if it's a new best. */
export function recordScore(id: string, score: number) {
  load();
  const prev = scores[id];
  if (prev !== undefined && prev >= score) return false;
  scores = { ...scores, [id]: score };
  try {
    localStorage.setItem(KEY, JSON.stringify(scores));
  } catch {}
  listeners.forEach((l) => l());
  return true;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** All best scores. Empty during SSR and the first client render. */
export function useProgress() {
  return useSyncExternalStore(
    subscribe,
    () => (load(), scores),
    () => EMPTY,
  );
}
