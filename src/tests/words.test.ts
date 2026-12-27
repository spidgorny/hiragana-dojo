import { describe, expect, it } from "vitest";
import {
  MAX_MS_PER_CHAR,
  MAX_REACTION_MS,
  MIN_MS_PER_CHAR,
  MIN_REACTION_MS,
  PRACTICE_WORDS,
  PRACTICE_WORD_BY_JP,
  STARTER_MS_PER_CHAR,
  WORD_MASTERED_MS,
  buildWordDeck,
  classifyWordMastery,
  computeWordPaceProfile,
  getWordThresholds,
  isWordMastered,
} from "../data/words";
import { getAcceptedWordRomaji } from "../engine/sentenceRomaji";
import { createSeededRng } from "../engine/seededRandom";

describe("single word vocabulary dataset and deck builder", () => {
  it("extracts >= 140 unique unambiguous words across all 3 levels and both scripts", () => {
    expect(PRACTICE_WORDS.length).toBeGreaterThanOrEqual(140);
    expect(PRACTICE_WORDS.filter((w) => w.level === 1).length).toBeGreaterThanOrEqual(30);
    expect(PRACTICE_WORDS.filter((w) => w.level === 2).length).toBeGreaterThanOrEqual(30);
    expect(PRACTICE_WORDS.filter((w) => w.level === 3).length).toBeGreaterThanOrEqual(30);
    expect(PRACTICE_WORDS.some((w) => w.script === "hiragana")).toBe(true);
    expect(PRACTICE_WORDS.some((w) => w.script === "katakana")).toBe(true);

    const ids = new Set<string>();
    const jps = new Set<string>();
    const glosses = new Set<string>();
    const asciiLowerRe = /^[a-z]+$/;

    for (const word of PRACTICE_WORDS) {
      expect(ids.has(word.id), `Duplicate id: ${word.id}`).toBe(false);
      expect(jps.has(word.jp), `Duplicate jp: ${word.jp}`).toBe(false);
      expect(glosses.has(word.gloss), `Duplicate gloss: ${word.gloss}`).toBe(false);
      ids.add(word.id);
      jps.add(word.jp);
      glosses.add(word.gloss);

      expect(word.romaji).toMatch(asciiLowerRe);
      expect(word.gloss).toBe(word.gloss.toLowerCase());
      expect(word.gloss.length).toBeGreaterThan(0);

      const accepted = getAcceptedWordRomaji(word);
      for (const a of accepted) {
        for (const b of accepted) {
          if (a !== b) {
            expect(
              b.startsWith(a),
              `Prefix collision in word "${word.jp}": "${a}" is a prefix of "${b}"`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it("builds progressive 15-word decks ordered L1 -> L2 -> L3 and level-specific 15-word decks", () => {
    const progressive = buildWordDeck("progressive", createSeededRng("words-seed"));
    expect(progressive.length).toBe(15);
    expect(progressive.slice(0, 5).every((w) => w.level === 1)).toBe(true);
    expect(progressive.slice(5, 10).every((w) => w.level === 2)).toBe(true);
    expect(progressive.slice(10, 15).every((w) => w.level === 3)).toBe(true);

    for (const level of [1, 2, 3] as const) {
      const deck = buildWordDeck(level, createSeededRng(`words-l${level}`));
      expect(deck.length).toBe(15);
      expect(deck.every((w) => w.level === level)).toBe(true);
    }
  });

  it("exposes lookup map and word mastery helper with 2.5s / 90% threshold", () => {
    const first = PRACTICE_WORDS[0];
    expect(PRACTICE_WORD_BY_JP.get(first.jp)).toBe(first);

    expect(isWordMastered(undefined)).toBe(false);
    expect(
      isWordMastered({ attempts: 0, mistakes: 0, avgMs: 1000 }),
    ).toBe(false);
    expect(
      isWordMastered({
        attempts: 10,
        mistakes: 1,
        avgMs: WORD_MASTERED_MS - 1,
      }),
    ).toBe(true);
    expect(
      isWordMastered({ attempts: 10, mistakes: 1, avgMs: WORD_MASTERED_MS }),
    ).toBe(false);
    expect(
      isWordMastered({ attempts: 10, mistakes: 2, avgMs: 1200 }),
    ).toBe(false);
  });

  it("computes adaptive pace profiles clamped between fluent and beginner bounds", () => {
    const starter = computeWordPaceProfile({});
    expect(starter.msPerChar).toBe(STARTER_MS_PER_CHAR);
    expect(starter.sampleCount).toBe(0);

    const sampleWords = PRACTICE_WORDS.slice(0, 6);

    const fastStats = Object.fromEntries(
      sampleWords.map((w) => [w.jp, { attempts: 3, avgMs: w.romaji.length * 120 }]),
    );
    const fastProfile = computeWordPaceProfile(fastStats);
    expect(fastProfile.msPerChar).toBe(MIN_MS_PER_CHAR);
    expect(fastProfile.reactionMs).toBe(MIN_REACTION_MS);

    const slowStats = Object.fromEntries(
      sampleWords.map((w) => [w.jp, { attempts: 3, avgMs: w.romaji.length * 900 }]),
    );
    const slowProfile = computeWordPaceProfile(slowStats);
    expect(slowProfile.msPerChar).toBe(MAX_MS_PER_CHAR);
    expect(slowProfile.reactionMs).toBe(MAX_REACTION_MS);

    const midStats = Object.fromEntries(
      sampleWords.map((w) => [w.jp, { attempts: 3, avgMs: w.romaji.length * 300 }]),
    );
    const midProfile = computeWordPaceProfile(midStats);
    expect(midProfile.msPerChar).toBeGreaterThan(MIN_MS_PER_CHAR);
    expect(midProfile.msPerChar).toBeLessThan(MAX_MS_PER_CHAR);

    // Longer words get proportionally more time
    const shortTarget = getWordThresholds(4, midProfile);
    const longTarget = getWordThresholds(10, midProfile);
    expect(longTarget.masteredMs).toBeGreaterThan(shortTarget.masteredMs);
  });

  it("classifies word mastery fairly and never marks 0-mistake words red", () => {
    const profile = computeWordPaceProfile({});
    const { masteredMs, learningMs } = getWordThresholds(6, profile);

    expect(classifyWordMastery(undefined, 6, profile)).toBe("unseen");
    expect(
      classifyWordMastery({ attempts: 10, mistakes: 1, avgMs: masteredMs }, 6, profile),
    ).toBe("mastered");
    // 0-mistake word stays amber/learning even when much slower than learningMs
    expect(
      classifyWordMastery({ attempts: 2, mistakes: 0, avgMs: 9000 }, 6, profile),
    ).toBe("learning");
    // Repeated mistakes or slow with mistakes classify as slow (red)
    expect(
      classifyWordMastery({ attempts: 5, mistakes: 2, avgMs: masteredMs }, 6, profile),
    ).toBe("slow");
    expect(
      classifyWordMastery({ attempts: 10, mistakes: 1, avgMs: learningMs + 100 }, 6, profile),
    ).toBe("slow");
  });
});
