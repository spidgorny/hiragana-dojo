import { shuffle } from "../engine/deck";
import {
  SENTENCES,
  type SentenceLevel,
  type SentenceTrack,
  type SentenceWord,
} from "./sentences";

export type WordDirection = "jp-to-romaji" | "en-to-romaji";

export interface PracticeWord extends SentenceWord {
  id: string;
  level: SentenceLevel;
  script: "hiragana" | "katakana";
}

const EXCLUDED_JP = new Set([
  "は",
  "へ",
  "を",
  "が",
  "の",
  "に",
  "で",
  "と",
  "か",
  "も",
  "から",
  "まで",
  "ので",
  "のに",
  "ながら",
  "けど",
  "けれど",
  "ね",
  "よ",
  "じゃ",
  "では",
  "です",
  "います",
  "あります",
  "ありません",
  "して",
  "いって",
  "いった",
  "ほう",
  "いく",
  "かう",
  "はやい",
  "この",
]);

const CANONICAL_GLOSS: Record<string, string> = {
  たべます: "eat",
  はしります: "run",
  すき: "like",
  いい: "good",
  わたし: "i",
  よる: "night",
  うえ: "up / on top",
  とても: "very",
  あいます: "meet",
  します: "do",
};

const KATAKANA_RE = /[\u30A0-\u30FF]/;

function buildPracticeWords(): PracticeWord[] {
  // Pass 1: collect unique non-excluded words by jp, keeping lowest level and merging aliases
  const byJp = new Map<
    string,
    { jp: string; romaji: string; gloss: string; level: SentenceLevel; aliases: Set<string> }
  >();

  for (const sentence of SENTENCES) {
    for (const word of sentence.words) {
      if (EXCLUDED_JP.has(word.jp)) continue;
      const existing = byJp.get(word.jp);
      if (!existing) {
        byJp.set(word.jp, {
          jp: word.jp,
          romaji: word.romaji,
          gloss: (CANONICAL_GLOSS[word.jp] ?? word.gloss).trim().toLowerCase(),
          level: sentence.level,
          aliases: new Set(word.aliases ?? []),
        });
      } else {
        if (sentence.level < existing.level) {
          existing.level = sentence.level;
        }
        for (const alias of word.aliases ?? []) {
          existing.aliases.add(alias);
        }
      }
    }
  }

  // Sort by lowest level first so gloss deduplication keeps the earliest-level word
  const sorted = Array.from(byJp.values()).sort((a, b) => a.level - b.level);

  // Pass 2: deduplicate by lowercase gloss for unambiguous EN → Romaji prompts
  const seenGlosses = new Set<string>();
  const usedIds = new Set<string>();
  const result: PracticeWord[] = [];

  for (const item of sorted) {
    if (seenGlosses.has(item.gloss)) continue;
    seenGlosses.add(item.gloss);

    const baseId = `w-${item.level}-${item.romaji}`;
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);

    const aliases = Array.from(item.aliases);
    const entry: PracticeWord = {
      id,
      jp: item.jp,
      romaji: item.romaji,
      gloss: item.gloss,
      level: item.level,
      script: KATAKANA_RE.test(item.jp) ? "katakana" : "hiragana",
      ...(aliases.length > 0 ? { aliases } : {}),
    };
    result.push(entry);
  }

  return result;
}

export const PRACTICE_WORDS: readonly PracticeWord[] = buildPracticeWords();

export const PRACTICE_WORD_BY_JP: ReadonlyMap<string, PracticeWord> = new Map(
  PRACTICE_WORDS.map((w) => [w.jp, w]),
);

export const WORD_MASTERED_MS = 2500;
export const WORD_LEARNING_MS = 4500;

export const MIN_MS_PER_CHAR = 180;
export const MAX_MS_PER_CHAR = 500;
export const STARTER_MS_PER_CHAR = 450;
export const MIN_REACTION_MS = 600;
export const MAX_REACTION_MS = 1400;
export const MIN_ADAPTIVE_WORDS = 5;

export interface WordPaceProfile {
  msPerChar: number;
  reactionMs: number;
  sampleCount: number;
  typicalWordMs: number;
}

export type WordMasteryTier = "unseen" | "mastered" | "learning" | "slow";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeWordPaceProfile(
  wordStats: Record<string, { attempts: number; avgMs: number }>,
): WordPaceProfile {
  const rates: number[] = [];

  for (const [jp, stat] of Object.entries(wordStats)) {
    if (!stat || stat.attempts <= 0) continue;
    const word = PRACTICE_WORD_BY_JP.get(jp);
    const len = Math.max(2, word ? word.romaji.length : jp.length * 2);
    rates.push(stat.avgMs / len);
  }

  let msPerChar = STARTER_MS_PER_CHAR;
  if (rates.length >= MIN_ADAPTIVE_WORDS) {
    rates.sort((a, b) => a - b);
    const mid = Math.floor(rates.length / 2);
    const median =
      rates.length % 2 === 1
        ? rates[mid]
        : (rates[mid - 1] + rates[mid]) / 2;
    msPerChar = clamp(median * 1.05, MIN_MS_PER_CHAR, MAX_MS_PER_CHAR);
  }

  const ratio =
    (msPerChar - MIN_MS_PER_CHAR) / (MAX_MS_PER_CHAR - MIN_MS_PER_CHAR);
  const reactionMs = Math.round(
    MIN_REACTION_MS + ratio * (MAX_REACTION_MS - MIN_REACTION_MS),
  );
  const roundedMsPerChar = Math.round(msPerChar);
  const typicalWordMs = Math.round(reactionMs + msPerChar * 6);

  return {
    msPerChar: roundedMsPerChar,
    reactionMs,
    sampleCount: rates.length,
    typicalWordMs,
  };
}

export function getWordThresholds(
  romajiLength: number,
  profile: WordPaceProfile,
): { masteredMs: number; learningMs: number } {
  const len = Math.max(2, romajiLength);
  const masteredMs = Math.round(profile.reactionMs + profile.msPerChar * len);
  const learningMs = Math.round(masteredMs * 1.8);
  return { masteredMs, learningMs };
}

export function classifyWordMastery(
  stat: { attempts: number; mistakes: number; avgMs: number } | undefined,
  romajiLength: number,
  profile: WordPaceProfile,
): WordMasteryTier {
  if (!stat || stat.attempts === 0) return "unseen";
  const acc = (stat.attempts - stat.mistakes) / stat.attempts;
  const { masteredMs, learningMs } = getWordThresholds(romajiLength, profile);

  if (stat.avgMs <= masteredMs && acc >= 0.9) return "mastered";
  if (stat.mistakes === 0) return "learning";
  if (stat.avgMs <= learningMs && acc >= 0.7) return "learning";
  return "slow";
}

export function isWordMastered(
  stat: { attempts: number; mistakes: number; avgMs: number } | undefined,
  romajiLength = 6,
  profile?: WordPaceProfile,
): boolean {
  if (profile) {
    return classifyWordMastery(stat, romajiLength, profile) === "mastered";
  }
  if (!stat || stat.attempts === 0) return false;
  return (
    stat.avgMs < WORD_MASTERED_MS &&
    (stat.attempts - stat.mistakes) / stat.attempts >= 0.9
  );
}

const WORDS_PER_RUN = 15;
const PROGRESSIVE_PER_LEVEL = 5;

export function buildWordDeck(
  track: SentenceTrack,
  rng: () => number = Math.random,
): PracticeWord[] {
  if (track === "progressive") {
    const pick = (level: SentenceLevel) =>
      shuffle(
        PRACTICE_WORDS.filter((w) => w.level === level),
        rng,
      )
        .slice(0, PROGRESSIVE_PER_LEVEL)
        .sort((a, b) => a.romaji.length - b.romaji.length);

    return [...pick(1), ...pick(2), ...pick(3)];
  }

  return shuffle(
    PRACTICE_WORDS.filter((w) => w.level === track),
    rng,
  ).slice(0, WORDS_PER_RUN);
}
