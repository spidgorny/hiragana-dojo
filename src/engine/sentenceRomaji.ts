import type { SentenceWord } from "../data/sentences";
import type { RomajiMatchState, RomajiStepResult } from "./romaji";

const MAX_VARIANTS = 24;

const SYLLABLE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["sha", "sya"],
  ["shu", "syu"],
  ["sho", "syo"],
  ["cha", "tya"],
  ["chu", "tyu"],
  ["cho", "tyo"],
  ["ja", "zya"],
  ["ju", "zyu"],
  ["jo", "zyo"],
  ["shi", "si"],
  ["chi", "ti"],
  ["tsu", "tu"],
  ["fu", "hu"],
  ["ji", "zi"],
];

function expandHepburnKunrei(seed: string): string[] {
  const results = new Set<string>([seed]);
  const queue: string[] = [seed];

  while (queue.length > 0 && results.size < MAX_VARIANTS) {
    const current = queue.shift()!;
    for (const [hepburn, kunrei] of SYLLABLE_PAIRS) {
      if (current.includes(hepburn)) {
        const variant = current.replace(hepburn, kunrei);
        if (!results.has(variant)) {
          results.add(variant);
          queue.push(variant);
          if (results.size >= MAX_VARIANTS) break;
        }
      }
      if (current.includes(kunrei)) {
        const variant = current.replace(kunrei, hepburn);
        if (!results.has(variant)) {
          results.add(variant);
          queue.push(variant);
          if (results.size >= MAX_VARIANTS) break;
        }
      }
    }
  }

  return Array.from(results);
}

/**
 * Returns accepted romaji spellings for a sentence word, expanding forgiving
 * Hepburn ↔ Kunrei syllable pairs without creating unbounded combinations.
 */
export function getAcceptedWordRomaji(word: SentenceWord): string[] {
  const base = [word.romaji, ...(word.aliases ?? [])]
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const unique = new Set<string>();
  for (const spelling of base) {
    for (const expanded of expandHepburnKunrei(spelling)) {
      unique.add(expanded);
      if (unique.size >= MAX_VARIANTS) {
        return Array.from(unique);
      }
    }
  }
  return Array.from(unique);
}

export function getWordMaxRomajiLength(word: SentenceWord): number {
  const accepted = getAcceptedWordRomaji(word);
  return Math.max(3, ...accepted.map((s) => s.length));
}

export function sanitizeWordRomajiInput(raw: string, maxLength: number): string {
  return raw.replace(/[^a-zA-Z]/g, "").toLowerCase().slice(0, maxLength);
}

export function evaluateWordRomajiInput(
  rawInput: string,
  word: SentenceWord,
): RomajiMatchState {
  const input = rawInput.trim().toLowerCase();
  if (input.length === 0) return "empty";

  const accepted = getAcceptedWordRomaji(word);
  if (accepted.includes(input)) {
    return "exact";
  }

  if (accepted.some((candidate) => candidate.startsWith(input))) {
    return "prefix";
  }

  return "wrong";
}

export function stepWordRomajiInput(
  prevTyped: string,
  nextRaw: string,
  word: SentenceWord,
): RomajiStepResult {
  const maxLength = getWordMaxRomajiLength(word);
  const prev = sanitizeWordRomajiInput(prevTyped, maxLength);
  const next = sanitizeWordRomajiInput(nextRaw, maxLength);

  if (next === prev) {
    return {
      nextTyped: prev,
      matchState: evaluateWordRomajiInput(prev, word),
      changed: false,
      shouldRecordMistake: false,
    };
  }

  const prevState = evaluateWordRomajiInput(prev, word);
  const nextState = evaluateWordRomajiInput(next, word);
  const isGrowing = next.length > prev.length;

  return {
    nextTyped: next,
    matchState: nextState,
    changed: true,
    shouldRecordMistake: isGrowing && nextState === "wrong" && prevState !== "wrong",
  };
}
