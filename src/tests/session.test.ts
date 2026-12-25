import { describe, expect, it } from "vitest";
import { BASIC_KANA } from "../data/kana";
import {
  getKanaWeight,
  pickAdaptiveNext,
  requeueEntry,
  updateKanaStat,
  type KanaMasteryStat,
} from "../engine/deck";
import {
  MISTAKE_PENALTY_MS,
  computeAccuracyPercent,
  computeAnswerXp,
  computeComboMultiplier,
  computeEffectiveTimeMs,
  computeKpm,
  computeRollingKpmSeries,
  computeSetAccuracyPercent,
  computeSlowestKana,
  formatSeconds,
  getGhostStatus,
  type AnswerSample,
} from "../engine/session";

describe("adaptive deck and Leitner boxes", () => {
  it("promotes clean fast answers and resets box to 0 on mistakes", () => {
    const s1 = updateKanaStat(undefined, 900, false, 100);
    expect(s1.box).toBe(1);
    expect(s1.attempts).toBe(1);
    expect(s1.mistakes).toBe(0);

    const s2 = updateKanaStat(s1, 800, false, 200);
    expect(s2.box).toBe(2);

    // Slow clean answer does not promote
    const s3 = updateKanaStat(s2, 2200, false, 300);
    expect(s3.box).toBe(2);

    // Mistake resets Leitner box back to 0
    const s4 = updateKanaStat(s3, 1200, true, 400);
    expect(s4.box).toBe(0);
    expect(s4.mistakes).toBe(1);
  });

  it("weights unseen and weak kana higher than mastered kana", () => {
    const mastered: KanaMasteryStat = {
      attempts: 10,
      mistakes: 0,
      avgMs: 650,
      box: 4,
      lastSeenAt: 1,
    };
    const weak: KanaMasteryStat = {
      attempts: 5,
      mistakes: 3,
      avgMs: 2400,
      box: 0,
      lastSeenAt: 1,
    };
    expect(getKanaWeight(undefined)).toBeGreaterThan(getKanaWeight(mastered));
    expect(getKanaWeight(weak)).toBeGreaterThan(getKanaWeight(mastered));
  });

  it("avoids repeating the last character when pool size > 1", () => {
    const pool = BASIC_KANA.slice(0, 3);
    const next = pickAdaptiveNext(pool, {}, pool[0].char, () => 0);
    expect(next.char).not.toBe(pool[0].char);
  });

  it("requeues missed items after offset without dropping items", () => {
    const next = requeueEntry(["a", "b", "c", "d"], "x", 2);
    expect(next).toEqual(["a", "b", "x", "c", "d"]);
  });
});

describe("session scoring and ghost splits", () => {
  it("adds 3s per mistake to effective time", () => {
    expect(computeEffectiveTimeMs(52_400, 0)).toBe(52_400);
    expect(computeEffectiveTimeMs(52_400, 2)).toBe(52_400 + 2 * MISTAKE_PENALTY_MS);
    expect(formatSeconds(65_430)).toBe("1:05.4");
    expect(formatSeconds(41_200)).toBe("41.2s");
  });

  it("computes accuracy, KPM, combo multiplier, and XP bonuses", () => {
    expect(computeAccuracyPercent(46, 0)).toBe(100);
    expect(computeAccuracyPercent(45, 5)).toBe(90);
    expect(computeKpm(46, 60_000)).toBe(46);

    expect(computeSetAccuracyPercent(["あ", "い"], {})).toBeNull();
    expect(
      computeSetAccuracyPercent(["あ", "い", "う"], {
        あ: { attempts: 10, mistakes: 1 },
        い: { attempts: 5, mistakes: 2 },
      }),
    ).toBe(80);

    expect(computeComboMultiplier(0)).toBe(1);
    expect(computeComboMultiplier(5)).toBe(2);
    expect(computeComboMultiplier(25)).toBe(5);

    expect(computeAnswerXp(700, 10, false)).toBe(35); // 10 * 3 + 5 speed bonus
    expect(computeAnswerXp(1200, 0, false)).toBe(12); // 10 * 1 + 2 speed bonus
    expect(computeAnswerXp(2000, 10, true)).toBe(0);
  });

  it("computes rolling KPM and slowest 5 prioritizing mistakes", () => {
    const samples: AnswerSample[] = [
      { char: "あ", romaji: "a", ms: 1000, hadMistake: false, elapsedAtFinishMs: 1000 },
      { char: "い", romaji: "i", ms: 1000, hadMistake: false, elapsedAtFinishMs: 2000 },
      { char: "ぬ", romaji: "nu", ms: 1500, hadMistake: true, elapsedAtFinishMs: 3500 },
      { char: "め", romaji: "me", ms: 2600, hadMistake: false, elapsedAtFinishMs: 6100 },
    ];

    const series = computeRollingKpmSeries(samples, 2);
    expect(series.length).toBe(4);
    expect(series[1]).toBe(60);

    const slowest = computeSlowestKana(samples, 2);
    expect(slowest[0].char).toBe("ぬ"); // mistake prioritized
    expect(slowest[1].char).toBe("め"); // next slowest clean
  });

  it("calculates PB ghost index and ahead/behind delta", () => {
    const splits = [1000, 2200, 3500, 5000];
    expect(getGhostStatus(undefined, 2, 2000)).toBeNull();
    expect(getGhostStatus(splits, 2, 1800)).toEqual({
      ghostIndex: 1,
      deltaMs: -400,
    });
    expect(getGhostStatus(splits, 3, 4100)).toEqual({
      ghostIndex: 3,
      deltaMs: 600,
    });
  });
});
