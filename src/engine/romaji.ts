import type { KanaEntry } from "../data/kana";

export type RomajiMatchState = "empty" | "exact" | "prefix" | "wrong";

export const MAX_ROMAJI_LENGTH = 3;

export interface RomajiStepResult {
  nextTyped: string;
  matchState: RomajiMatchState;
  changed: boolean;
  shouldRecordMistake: boolean;
}

export function normalizeRomaji(raw: string): string {
  return raw.trim().toLowerCase();
}

export function sanitizeRomajiInput(raw: string): string {
  return raw.replace(/[^a-zA-Z]/g, "").toLowerCase().slice(0, MAX_ROMAJI_LENGTH);
}

export function getAcceptedRomaji(entry: KanaEntry): string[] {
  const list = [entry.romaji, ...entry.aliases].map((s) => s.toLowerCase());
  return Array.from(new Set(list));
}

/**
 * Evaluates typed romaji against a single kana entry.
 * Note: standalone ん matches "n" immediately so sprint speed runs never stall.
 */
export function evaluateRomajiInput(
  rawInput: string,
  entry: KanaEntry,
): RomajiMatchState {
  const input = normalizeRomaji(rawInput);
  if (input.length === 0) return "empty";

  const accepted = getAcceptedRomaji(entry);
  if (accepted.includes(input)) {
    return "exact";
  }

  if (accepted.some((candidate) => candidate.startsWith(input))) {
    return "prefix";
  }

  return "wrong";
}

/**
 * Advances romaji typing state by one edit (keystroke, paste, or backspace),
 * keeping input ASCII-letter-only and capped at MAX_ROMAJI_LENGTH.
 */
export function stepRomajiInput(
  prevTyped: string,
  nextRaw: string,
  entry: KanaEntry,
): RomajiStepResult {
  const prev = sanitizeRomajiInput(prevTyped);
  const next = sanitizeRomajiInput(nextRaw);

  if (next === prev) {
    return {
      nextTyped: prev,
      matchState: evaluateRomajiInput(prev, entry),
      changed: false,
      shouldRecordMistake: false,
    };
  }

  const prevState = evaluateRomajiInput(prev, entry);
  const nextState = evaluateRomajiInput(next, entry);
  const isGrowing = next.length > prev.length;

  return {
    nextTyped: next,
    matchState: nextState,
    changed: true,
    shouldRecordMistake: isGrowing && nextState === "wrong" && prevState !== "wrong",
  };
}
