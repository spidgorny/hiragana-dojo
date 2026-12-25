import { describe, expect, it } from "vitest";
import {
  ALL_KANA,
  BASIC_KANA,
  COMBO_KANA,
  DAKUTEN_KANA,
  KANA_BY_CHAR,
  KATAKANA_KANA,
} from "../data/kana";
import { KATAKANA_GROUPS } from "../data/katakana";
import { VISUAL_GROUPS } from "../data/visualGroups";

describe("kana dataset and visual groups", () => {
  it("contains exact set sizes: 46 basic, 25 dakuten, 33 combos, 46 katakana", () => {
    expect(BASIC_KANA.length).toBe(46);
    expect(DAKUTEN_KANA.length).toBe(25);
    expect(COMBO_KANA.length).toBe(33);
    expect(KATAKANA_KANA.length).toBe(46);
    expect(ALL_KANA.length).toBe(150);
    expect(KANA_BY_CHAR.size).toBe(150);
  });

  it("partitions all 46 basic hiragana into exactly one visual group", () => {
    expect(VISUAL_GROUPS.length).toBe(12);

    const seen = new Map<string, string>();
    for (const group of VISUAL_GROUPS) {
      for (const ch of group.chars) {
        expect(seen.has(ch), `Duplicate char ${ch} in ${group.id}`).toBe(false);
        seen.set(ch, group.id);
      }
    }

    expect(seen.size).toBe(46);

    for (const entry of BASIC_KANA) {
      const groupId = seen.get(entry.char);
      expect(groupId, `Missing visual group for ${entry.char}`).toBeDefined();
      expect(entry.groupId).toBe(groupId);
    }
  });

  it("partitions all 46 katakana into exactly one visual group", () => {
    expect(KATAKANA_GROUPS.length).toBe(11);

    const seen = new Map<string, string>();
    for (const group of KATAKANA_GROUPS) {
      for (const ch of group.chars) {
        expect(seen.has(ch), `Duplicate katakana ${ch} in ${group.id}`).toBe(false);
        seen.set(ch, group.id);
      }
    }

    expect(seen.size).toBe(46);

    for (const entry of KATAKANA_KANA) {
      const groupId = seen.get(entry.char);
      expect(groupId, `Missing katakana group for ${entry.char}`).toBeDefined();
      expect(entry.katakanaGroupId).toBe(groupId);
    }
  });

  it("has valid confusable references for every kana", () => {
    for (const entry of ALL_KANA) {
      expect(entry.mnemonic.trim().length).toBeGreaterThan(0);
      for (const confusable of entry.confusables ?? []) {
        expect(
          KANA_BY_CHAR.has(confusable.char),
          `Unknown confusable ${confusable.char} on ${entry.char}`,
        ).toBe(true);
        expect(confusable.char).not.toBe(entry.char);
        expect(confusable.diff.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
