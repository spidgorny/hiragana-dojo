import type { KanaEntry } from "../data/kana";

export type RomajiMatchState = "empty" | "exact" | "prefix" | "wrong";

export function normalizeRomaji(raw: string): string {
  return raw.trim().toLowerCase();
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
