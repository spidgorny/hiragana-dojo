import { describe, expect, it } from "vitest";
import { BASIC_KANA } from "../data/kana";
import {
  evaluateNewBadges,
  evaluateSetUnlocks,
  getDojoRank,
} from "../engine/badges";
import { shuffle } from "../engine/deck";
import { createSeededRng } from "../engine/seededRandom";
import { LocalScoreStore } from "../store/localScoreStore";
import {
  STORAGE_KEY,
  createDefaultState,
  loadDojoState,
  saveDojoState,
  updateDailyStreak,
} from "../store/storage";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

describe("seeded daily challenge PRNG", () => {
  it("produces identical shuffles for same date and different shuffles across dates", () => {
    const a = shuffle(BASIC_KANA, createSeededRng("hiragana-dojo:2026-12-25:basic")).map((k) => k.char);
    const b = shuffle(BASIC_KANA, createSeededRng("hiragana-dojo:2026-12-25:basic")).map((k) => k.char);
    const c = shuffle(BASIC_KANA, createSeededRng("hiragana-dojo:2026-12-26:basic")).map((k) => k.char);

    expect(a).toEqual(b);
    expect(a.length).toBe(46);
    expect(a).not.toEqual(c);
  });
});

describe("daily streak and gamification", () => {
  it("increments consecutively, stays idempotent same day, and resets on gap", () => {
    const d1 = updateDailyStreak({ current: 0, best: 0, lastDate: null }, "2026-12-01");
    expect(d1).toEqual({ current: 1, best: 1, lastDate: "2026-12-01" });

    const d1Again = updateDailyStreak(d1, "2026-12-01");
    expect(d1Again).toEqual(d1);

    const d2 = updateDailyStreak(d1, "2026-12-02");
    expect(d2).toEqual({ current: 2, best: 2, lastDate: "2026-12-02" });

    const d5 = updateDailyStreak(d2, "2026-12-05");
    expect(d5).toEqual({ current: 1, best: 2, lastDate: "2026-12-05" });
  });

  it("unlocks dakuten and combos at >=90% accuracy and awards badges", () => {
    const u0 = { dakuten: false, combo: false, unlockAllOverride: false };
    const failed = evaluateSetUnlocks("sprint", "basic", 85, u0);
    expect(failed.next.dakuten).toBe(false);

    const u1 = evaluateSetUnlocks("sprint", "basic", 92, u0);
    expect(u1.next.dakuten).toBe(true);
    expect(u1.message).toContain("Dakuten");

    const u2 = evaluateSetUnlocks("daily", "dakuten", 95, u1.next);
    expect(u2.next.combo).toBe(true);

    const badges = evaluateNewBadges({
      mode: "sprint",
      kanaSet: "basic",
      effectiveTimeMs: 54_000,
      mistakes: 0,
      correctCount: 46,
      streakCurrent: 7,
      kanaStats: {},
      unlockedSets: u2.next,
      existingBadgeIds: [],
    });
    const ids = badges.map((b) => b.id);
    expect(ids).toContain("first-clear");
    expect(ids).toContain("sub-90");
    expect(ids).toContain("sub-60");
    expect(ids).toContain("flawless");
    expect(ids).toContain("streak-3");
    expect(ids).toContain("streak-7");
    expect(ids).toContain("dakuten-unlocked");
    expect(ids).toContain("combos-unlocked");

    expect(getDojoRank(0).current.name).toBe("White Belt");
    expect(getDojoRank(1800).current.name).toBe("Green Belt");
  });
});

describe("LocalScoreStore leaderboard and PB ghost retrieval", () => {
  it("keeps top 10 sorted by fastest effectiveTimeMs for sprint and exposes PB ghost", async () => {
    const store = new LocalScoreStore(new MemoryStorage());

    for (let i = 0; i < 12; i += 1) {
      await store.submitScore({
        id: `s-${i}`,
        nickname: "Slawa",
        mode: "sprint",
        set: "basic",
        dateKey: "2026-12-25",
        createdAt: 1000 + i,
        elapsedMs: 80_000 - i * 2000,
        mistakes: 0,
        effectiveTimeMs: 80_000 - i * 2000,
        correctCount: 46,
        accuracy: 100,
        kpm: 40,
        ghostSplits: [1000, 2000],
      });
    }

    const list = await store.listScores("sprint");
    expect(list.length).toBe(10);
    expect(list[0].id).toBe("s-11");
    expect(list[0].effectiveTimeMs).toBe(58_000);

    const pb = await store.getPersonalBest("sprint");
    expect(pb?.id).toBe("s-11");
    expect(pb?.ghostSplits).toEqual([1000, 2000]);
  });

  it("ranks blitz scores descending by correctCount", async () => {
    const store = new LocalScoreStore(new MemoryStorage());
    await store.submitScore({
      id: "b1",
      nickname: "A",
      mode: "blitz",
      set: "basic",
      dateKey: "2026-12-25",
      createdAt: 1,
      elapsedMs: 60_000,
      mistakes: 0,
      effectiveTimeMs: 60_000,
      correctCount: 28,
      accuracy: 95,
      kpm: 28,
    });
    await store.submitScore({
      id: "b2",
      nickname: "B",
      mode: "blitz",
      set: "basic",
      dateKey: "2026-12-25",
      createdAt: 2,
      elapsedMs: 60_000,
      mistakes: 1,
      effectiveTimeMs: 63_000,
      correctCount: 42,
      accuracy: 97,
      kpm: 42,
    });

    const list = await store.listScores("blitz");
    expect(list[0].id).toBe("b2");
  });

  it("loads legacy v1 state without bestAccuracy and persists valid percentages", () => {
    const storage = new MemoryStorage();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        nickname: "Slawa",
        xp: 120,
        totalRuns: 1,
      }),
    );
    expect(loadDojoState(storage).bestAccuracy).toEqual({
      basic: null,
      dakuten: null,
      combo: null,
      katakana: null,
    });

    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        bestAccuracy: { basic: 84.6, dakuten: 120, combo: "bad" },
      }),
    );
    expect(loadDojoState(storage).bestAccuracy).toEqual({
      basic: 84.6,
      dakuten: 100,
      combo: null,
      katakana: null,
    });
    expect(loadDojoState(storage).wordStats).toEqual({});
    expect(loadDojoState(storage).speechEnabled).toBe(true);

    const withWords = createDefaultState();
    withWords.speechEnabled = false;
    withWords.wordStats["すし"] = {
      attempts: 3,
      mistakes: 0,
      avgMs: 1400,
      box: 2,
      lastSeenAt: 123456,
    };
    saveDojoState(withWords, storage);
    expect(loadDojoState(storage).wordStats["すし"]).toEqual(
      withWords.wordStats["すし"],
    );
    expect(loadDojoState(storage).speechEnabled).toBe(false);
  });
});
