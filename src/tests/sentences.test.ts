import { describe, expect, it } from "vitest";
import { SENTENCES, buildSentenceDeck } from "../data/sentences";
import {
  evaluateWordRomajiInput,
  getAcceptedWordRomaji,
  stepWordRomajiInput,
} from "../engine/sentenceRomaji";
import { createSeededRng } from "../engine/seededRandom";

describe("sentence dataset and romaji matcher", () => {
  it("contains 90 sentences (30 per level) with unique ids, lowercase English, ASCII romaji, and glosses", () => {
    expect(SENTENCES.length).toBe(90);
    expect(SENTENCES.filter((s) => s.level === 1).length).toBe(30);
    expect(SENTENCES.filter((s) => s.level === 2).length).toBe(30);
    expect(SENTENCES.filter((s) => s.level === 3).length).toBe(30);

    const ids = new Set(SENTENCES.map((s) => s.id));
    expect(ids.size).toBe(SENTENCES.length);

    const katakanaRe = /[\u30A0-\u30FF]/;
    const asciiLowerRe = /^[a-z]+$/;
    for (const sentence of SENTENCES) {
      expect(sentence.english).toBe(sentence.english.toLowerCase());
      expect(sentence.english.length).toBeGreaterThan(0);
      expect(sentence.words.length).toBeGreaterThanOrEqual(3);

      for (const word of sentence.words) {
        expect(word.jp.length).toBeGreaterThan(0);
        expect(word.romaji).toMatch(asciiLowerRe);
        expect(word.gloss.length).toBeGreaterThan(0);
        for (const alias of word.aliases ?? []) {
          expect(alias).toMatch(asciiLowerRe);
        }
      }

      const hasKatakana = sentence.words.some((w) => katakanaRe.test(w.jp));
      if (sentence.level === 1) {
        expect(hasKatakana).toBe(false);
      } else {
        expect(hasKatakana).toBe(true);
      }
    }
  });

  it("has no prefix collisions among accepted romaji spellings for any word", () => {
    for (const sentence of SENTENCES) {
      for (const word of sentence.words) {
        const accepted = getAcceptedWordRomaji(word);
        for (const a of accepted) {
          for (const b of accepted) {
            if (a !== b) {
              expect(
                b.startsWith(a),
                `Prefix collision in ${sentence.id} word "${word.jp}": "${a}" is a prefix of "${b}"`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });

  it("supports particle aliases, Hepburn/Kunrei variants, and katakana long vowels", () => {
    const school = SENTENCES.find((s) => s.id === "l1-school")!;
    expect(evaluateWordRomajiInput("wa", school.words[1])).toBe("exact");
    expect(evaluateWordRomajiInput("ha", school.words[1])).toBe("exact");
    expect(evaluateWordRomajiInput("e", school.words[3])).toBe("exact");
    expect(evaluateWordRomajiInput("he", school.words[3])).toBe("exact");

    const sushi = SENTENCES.find((s) => s.id === "l1-sushi")!;
    expect(evaluateWordRomajiInput("o", sushi.words[3])).toBe("exact");
    expect(evaluateWordRomajiInput("wo", sushi.words[3])).toBe("exact");
    expect(evaluateWordRomajiInput("susi", sushi.words[2])).toBe("exact");
    expect(evaluateWordRomajiInput("sushi", sushi.words[2])).toBe("exact");

    const coffee = SENTENCES.find((s) => s.id === "l2-coffee")!;
    expect(evaluateWordRomajiInput("koohii", coffee.words[2])).toBe("exact");
    expect(evaluateWordRomajiInput("kohi", coffee.words[2])).toBe("exact");

    const train = SENTENCES.find((s) => s.id === "l3-train")!;
    expect(evaluateWordRomajiInput("densya", train.words[0])).toBe("exact");
    expect(evaluateWordRomajiInput("densha", train.words[0])).toBe("exact");
  });

  it("keeps wrong letters visible, avoids double penalties, supports Backspace, and caps length", () => {
    const sushiWord = SENTENCES.find((s) => s.id === "l1-sushi")!.words[2];

    const s1 = stepWordRomajiInput("", "su", sushiWord);
    expect(s1).toEqual({
      nextTyped: "su",
      matchState: "prefix",
      changed: true,
      shouldRecordMistake: false,
    });

    const wrong = stepWordRomajiInput("su", "suk", sushiWord);
    expect(wrong).toEqual({
      nextTyped: "suk",
      matchState: "wrong",
      changed: true,
      shouldRecordMistake: true,
    });

    const moreWrong = stepWordRomajiInput("suk", "suki", sushiWord);
    expect(moreWrong.shouldRecordMistake).toBe(false);
    expect(moreWrong.nextTyped).toBe("suki");

    // Backspace never penalizes
    const back = stepWordRomajiInput("suki", "suk", sushiWord);
    expect(back).toEqual({
      nextTyped: "suk",
      matchState: "wrong",
      changed: true,
      shouldRecordMistake: false,
    });

    // Length cap at longest accepted spelling (5 for "sushi")
    const capped = stepWordRomajiInput("sukia", "sukiax", sushiWord);
    expect(capped.changed).toBe(false);
    expect(capped.nextTyped).toBe("sukia");
  });

  it("orders progressive deck L1 -> L2 -> L3 with non-decreasing length within each level", () => {
    const deck = buildSentenceDeck("progressive", createSeededRng("test-seed"));
    expect(deck.length).toBe(6);
    expect(deck.map((s) => s.level)).toEqual([1, 1, 2, 2, 3, 3]);
    expect(deck[0].words.length).toBeLessThanOrEqual(deck[1].words.length);
    expect(deck[2].words.length).toBeLessThanOrEqual(deck[3].words.length);
    expect(deck[4].words.length).toBeLessThanOrEqual(deck[5].words.length);
  });

  it("validates EN → Romaji typing word by word and ignores spaces between words", () => {
    const ticket = SENTENCES.find((s) => s.id === "l2-ticket")!;
    const inputs = ["eiga", "no", "chiketto", "wo", "kaitai", "desu"];

    for (let i = 0; i < ticket.words.length; i += 1) {
      const word = ticket.words[i];
      // Leading/trailing space is ignored without recording a mistake
      const spaceOnly = stepWordRomajiInput("", " ", word);
      expect(spaceOnly.changed).toBe(false);
      expect(spaceOnly.shouldRecordMistake).toBe(false);

      // Typing a wrong letter records a single mistake until corrected
      const wrong = stepWordRomajiInput("", "z", word);
      expect(wrong.matchState).toBe("wrong");
      expect(wrong.shouldRecordMistake).toBe(true);
      const stillWrong = stepWordRomajiInput("z", "zx", word);
      expect(stillWrong.shouldRecordMistake).toBe(false);

      // Clearing and typing the expected romaji (including particle alias) completes the word
      const exact = stepWordRomajiInput("", inputs[i], word);
      expect(exact.matchState).toBe("exact");
      expect(exact.shouldRecordMistake).toBe(false);
    }
  });
});
