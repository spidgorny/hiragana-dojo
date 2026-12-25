import { describe, expect, it } from "vitest";
import { KANA_BY_CHAR } from "../data/kana";
import {
  evaluateRomajiInput,
  getAcceptedRomaji,
  sanitizeRomajiInput,
  stepRomajiInput,
} from "../engine/romaji";

describe("romaji matcher", () => {
  it("handles primary and alias spellings for forgiving speed typing", () => {
    const cases: Array<[string, string[]]> = [
      ["し", ["shi", "si"]],
      ["ち", ["chi", "ti"]],
      ["つ", ["tsu", "tu"]],
      ["ふ", ["fu", "hu"]],
      ["じ", ["ji", "zi"]],
      ["を", ["wo", "o"]],
      ["しゃ", ["sha", "sya"]],
      ["ちゃ", ["cha", "tya", "cya"]],
      ["じゃ", ["ja", "jya", "zya"]],
    ];

    for (const [ch, expected] of cases) {
      const entry = KANA_BY_CHAR.get(ch)!;
      expect(getAcceptedRomaji(entry)).toEqual(expected);
      for (const spelling of expected) {
        expect(evaluateRomajiInput(spelling, entry)).toBe("exact");
        expect(evaluateRomajiInput(spelling.toUpperCase(), entry)).toBe("exact");
      }
    }
  });

  it("matches standalone ん immediately on 'n' and also accepts 'nn'", () => {
    const nEntry = KANA_BY_CHAR.get("ん")!;
    expect(evaluateRomajiInput("n", nEntry)).toBe("exact");
    expect(evaluateRomajiInput("nn", nEntry)).toBe("exact");
    expect(evaluateRomajiInput("m", nEntry)).toBe("wrong");
  });

  it("returns empty, prefix, and wrong states accurately", () => {
    const shi = KANA_BY_CHAR.get("し")!;
    expect(evaluateRomajiInput("", shi)).toBe("empty");
    expect(evaluateRomajiInput("  ", shi)).toBe("empty");
    expect(evaluateRomajiInput("s", shi)).toBe("prefix");
    expect(evaluateRomajiInput("sh", shi)).toBe("prefix");
    expect(evaluateRomajiInput("sa", shi)).toBe("wrong");
    expect(evaluateRomajiInput("x", shi)).toBe("wrong");
  });

  it("sanitizes input to lowercase ASCII letters capped at 3 characters", () => {
    expect(sanitizeRomajiInput("SHi")).toBe("shi");
    expect(sanitizeRomajiInput(" k1a! ")).toBe("ka");
    expect(sanitizeRomajiInput("tsux")).toBe("tsu");
    expect(sanitizeRomajiInput("123-!")).toBe("");
  });

  it("keeps wrong letters visible, avoids double penalties, and supports Backspace", () => {
    const ka = KANA_BY_CHAR.get("か")!;

    const s1 = stepRomajiInput("", "k", ka);
    expect(s1).toEqual({
      nextTyped: "k",
      matchState: "prefix",
      changed: true,
      shouldRecordMistake: false,
    });

    const s2 = stepRomajiInput("k", "ko", ka);
    expect(s2).toEqual({
      nextTyped: "ko",
      matchState: "wrong",
      changed: true,
      shouldRecordMistake: true,
    });

    // Further wrong letter stays visible without double-penalizing
    const s3 = stepRomajiInput("ko", "kox", ka);
    expect(s3).toEqual({
      nextTyped: "kox",
      matchState: "wrong",
      changed: true,
      shouldRecordMistake: false,
    });

    // 4th letter is ignored
    const s4 = stepRomajiInput("kox", "koxy", ka);
    expect(s4).toEqual({
      nextTyped: "kox",
      matchState: "wrong",
      changed: false,
      shouldRecordMistake: false,
    });

    // Backspace never records mistakes and recovers from wrong -> prefix -> empty
    const b1 = stepRomajiInput("kox", "ko", ka);
    expect(b1).toEqual({
      nextTyped: "ko",
      matchState: "wrong",
      changed: true,
      shouldRecordMistake: false,
    });

    const b2 = stepRomajiInput("ko", "k", ka);
    expect(b2).toEqual({
      nextTyped: "k",
      matchState: "prefix",
      changed: true,
      shouldRecordMistake: false,
    });

    const b3 = stepRomajiInput("k", "", ka);
    expect(b3).toEqual({
      nextTyped: "",
      matchState: "empty",
      changed: true,
      shouldRecordMistake: false,
    });

    // Retyping wrong after returning to valid prefix records a mistake again
    const retryWrong = stepRomajiInput("k", "ki", ka);
    expect(retryWrong).toEqual({
      nextTyped: "ki",
      matchState: "wrong",
      changed: true,
      shouldRecordMistake: true,
    });

    // Correct completion matches exact
    const exact = stepRomajiInput("k", "ka", ka);
    expect(exact).toEqual({
      nextTyped: "ka",
      matchState: "exact",
      changed: true,
      shouldRecordMistake: false,
    });
  });
});
