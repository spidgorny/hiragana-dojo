import { describe, expect, it } from "vitest";
import { KANA_BY_CHAR } from "../data/kana";
import { evaluateRomajiInput, getAcceptedRomaji } from "../engine/romaji";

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
});
