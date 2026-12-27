import { describe, expect, it } from "vitest";
import {
  formatHashRoute,
  parseHashRoute,
  type HashRoute,
} from "../engine/hashRoute";

describe("parseHashRoute", () => {
  it("defaults empty and root hashes to learn", () => {
    expect(parseHashRoute("")).toEqual({ tab: "learn" });
    expect(parseHashRoute("#")).toEqual({ tab: "learn" });
    expect(parseHashRoute("#/")).toEqual({ tab: "learn" });
    expect(parseHashRoute("   #///  ")).toEqual({ tab: "learn" });
  });

  it("parses top-level tabs and aliases with case/slash normalization", () => {
    expect(parseHashRoute("#learn")).toEqual({ tab: "learn" });
    expect(parseHashRoute("#play")).toEqual({ tab: "play" });
    expect(parseHashRoute("#/PLAY/")).toEqual({ tab: "play" });
    expect(parseHashRoute("#stats")).toEqual({ tab: "stats" });
    expect(parseHashRoute("#progress")).toEqual({ tab: "stats" });
    expect(parseHashRoute("#badges")).toEqual({ tab: "stats" });
    expect(parseHashRoute("#leaderboard")).toEqual({ tab: "leaderboard" });
    expect(parseHashRoute("#Board/")).toEqual({ tab: "leaderboard" });
    expect(parseHashRoute("#scores")).toEqual({ tab: "leaderboard" });
  });

  it("parses learn deep links, shorthands, and visual group anchors", () => {
    expect(parseHashRoute("#learn/katakana")).toEqual({
      tab: "learn",
      learnSet: "katakana",
    });
    expect(parseHashRoute("#katakana")).toEqual({
      tab: "learn",
      learnSet: "katakana",
    });
    expect(parseHashRoute("#learn/dakuten")).toEqual({
      tab: "learn",
      learnSet: "dakuten",
    });
    expect(parseHashRoute("#dakuten")).toEqual({
      tab: "learn",
      learnSet: "dakuten",
    });
    expect(parseHashRoute("#learn/combo")).toEqual({
      tab: "learn",
      learnSet: "combo",
    });
    expect(parseHashRoute("#combos")).toEqual({
      tab: "learn",
      learnSet: "combo",
    });
    expect(parseHashRoute("#learn/crossed-loops")).toEqual({
      tab: "learn",
      learnSet: "basic",
      learnGroupId: "crossed-loops",
    });
    expect(parseHashRoute("#crossed-loops")).toEqual({
      tab: "learn",
      learnSet: "basic",
      learnGroupId: "crossed-loops",
    });
    expect(parseHashRoute("#learn/katakana/kata-dots-sweep")).toEqual({
      tab: "learn",
      learnSet: "katakana",
      learnGroupId: "kata-dots-sweep",
    });
    expect(parseHashRoute("#kata-dots-sweep")).toEqual({
      tab: "learn",
      learnSet: "katakana",
      learnGroupId: "kata-dots-sweep",
    });
  });

  it("parses play deep links, shorthands, sentence tracks, and query params", () => {
    expect(parseHashRoute("#play/words")).toEqual({
      tab: "play",
      playMode: "words",
    });
    expect(parseHashRoute("#words")).toEqual({
      tab: "play",
      playMode: "words",
    });
    expect(parseHashRoute("#play/words/2")).toEqual({
      tab: "play",
      playMode: "words",
      sentenceTrack: 2,
    });
    expect(parseHashRoute("#play/words/en")).toEqual({
      tab: "play",
      playMode: "words",
      wordDirection: "en-to-romaji",
    });
    expect(parseHashRoute("#words/en")).toEqual({
      tab: "play",
      playMode: "words",
      wordDirection: "en-to-romaji",
    });
    expect(parseHashRoute("#play/words/2?dir=en")).toEqual({
      tab: "play",
      playMode: "words",
      sentenceTrack: 2,
      wordDirection: "en-to-romaji",
    });
    expect(parseHashRoute("#play/sentences")).toEqual({
      tab: "play",
      playMode: "sentences",
    });
    expect(parseHashRoute("#sentences")).toEqual({
      tab: "play",
      playMode: "sentences",
    });
    expect(parseHashRoute("#play/sentences/2")).toEqual({
      tab: "play",
      playMode: "sentences",
      sentenceTrack: 2,
    });
    expect(parseHashRoute("#sentences/l3")).toEqual({
      tab: "play",
      playMode: "sentences",
      sentenceTrack: 3,
    });
    expect(parseHashRoute("#play/sprint/katakana")).toEqual({
      tab: "play",
      playMode: "sprint",
      playSet: "katakana",
    });
    expect(parseHashRoute("#play/daily")).toEqual({
      tab: "play",
      playMode: "daily",
    });
    expect(parseHashRoute("#blitz")).toEqual({
      tab: "play",
      playMode: "blitz",
    });
    expect(parseHashRoute("#play/katakana")).toEqual({
      tab: "play",
      playSet: "katakana",
    });
    expect(parseHashRoute("#play?mode=mastery&set=katakana")).toEqual({
      tab: "play",
      playMode: "mastery",
      playSet: "katakana",
    });
    expect(parseHashRoute("#play?mode=sentences&level=1")).toEqual({
      tab: "play",
      playMode: "sentences",
      sentenceTrack: 1,
    });
    expect(parseHashRoute("#play/translate")).toEqual({
      tab: "play",
      playMode: "translate",
    });
    expect(parseHashRoute("#translate")).toEqual({
      tab: "play",
      playMode: "translate",
    });
    expect(parseHashRoute("#play/translate/2")).toEqual({
      tab: "play",
      playMode: "translate",
      sentenceTrack: 2,
    });
    expect(parseHashRoute("#translate/l1")).toEqual({
      tab: "play",
      playMode: "translate",
      sentenceTrack: 1,
    });
  });

  it("parses leaderboard deep links and query params", () => {
    expect(parseHashRoute("#leaderboard/words")).toEqual({
      tab: "leaderboard",
      leaderboardMode: "words",
    });
    expect(parseHashRoute("#leaderboard/sentences")).toEqual({
      tab: "leaderboard",
      leaderboardMode: "sentences",
    });
    expect(parseHashRoute("#board/daily")).toEqual({
      tab: "leaderboard",
      leaderboardMode: "daily",
    });
    expect(parseHashRoute("#leaderboard?mode=blitz")).toEqual({
      tab: "leaderboard",
      leaderboardMode: "blitz",
    });
    expect(parseHashRoute("#leaderboard/translate")).toEqual({
      tab: "leaderboard",
      leaderboardMode: "translate",
    });
    expect(parseHashRoute("#board/translate")).toEqual({
      tab: "leaderboard",
      leaderboardMode: "translate",
    });
  });

  it("parses optional lang query param", () => {
    expect(parseHashRoute("#play/sentences?lang=ru")).toEqual({
      tab: "play",
      playMode: "sentences",
      lang: "ru",
    });
    expect(parseHashRoute("#katakana?lang=en")).toEqual({
      tab: "learn",
      learnSet: "katakana",
      lang: "en",
    });
    expect(parseHashRoute("#stats?lang=jp")).toEqual({
      tab: "stats",
    });
  });

  it("falls back safely to learn for unknown hashes", () => {
    expect(parseHashRoute("#nonexistent")).toEqual({ tab: "learn" });
    expect(parseHashRoute("#foo/bar/baz")).toEqual({ tab: "learn" });
  });
});

describe("formatHashRoute", () => {
  it("formats canonical hashes cleanly", () => {
    expect(formatHashRoute({ tab: "learn" })).toBe("#learn");
    expect(formatHashRoute({ tab: "learn", learnSet: "basic" })).toBe("#learn");
    expect(formatHashRoute({ tab: "learn", learnSet: "katakana" })).toBe(
      "#learn/katakana",
    );
    expect(
      formatHashRoute({
        tab: "learn",
        learnSet: "basic",
        learnGroupId: "crossed-loops",
      }),
    ).toBe("#learn/crossed-loops");
    expect(
      formatHashRoute({
        tab: "learn",
        learnSet: "katakana",
        learnGroupId: "kata-dots-sweep",
      }),
    ).toBe("#learn/kata-dots-sweep");

    expect(formatHashRoute({ tab: "play" })).toBe("#play");
    expect(
      formatHashRoute({ tab: "play", playMode: "sprint", playSet: "basic" }),
    ).toBe("#play");
    expect(
      formatHashRoute({ tab: "play", playMode: "sprint", playSet: "katakana" }),
    ).toBe("#play/sprint/katakana");
    expect(formatHashRoute({ tab: "play", playMode: "daily" })).toBe(
      "#play/daily",
    );
    expect(
      formatHashRoute({ tab: "play", playMode: "lookalike", playSet: "katakana" }),
    ).toBe("#play/lookalike");
    expect(
      formatHashRoute({
        tab: "play",
        playMode: "sentences",
        sentenceTrack: "progressive",
      }),
    ).toBe("#play/sentences");
    expect(
      formatHashRoute({ tab: "play", playMode: "sentences", sentenceTrack: 2 }),
    ).toBe("#play/sentences/2");

    expect(formatHashRoute({ tab: "stats" })).toBe("#stats");
    expect(formatHashRoute({ tab: "leaderboard" })).toBe("#leaderboard");
    expect(
      formatHashRoute({ tab: "leaderboard", leaderboardMode: "sprint" }),
    ).toBe("#leaderboard");
    expect(
      formatHashRoute({ tab: "leaderboard", leaderboardMode: "daily" }),
    ).toBe("#leaderboard/daily");
  });

  it("round-trips canonical routes through parseHashRoute", () => {
    const routes: HashRoute[] = [
      { tab: "learn" },
      { tab: "learn", learnSet: "katakana" },
      { tab: "learn", learnSet: "dakuten" },
      { tab: "learn", learnSet: "combo" },
      { tab: "learn", learnSet: "basic", learnGroupId: "crossed-loops" },
      { tab: "learn", learnSet: "katakana", learnGroupId: "kata-dots-sweep" },
      { tab: "play" },
      { tab: "play", playMode: "daily" },
      { tab: "play", playMode: "blitz", playSet: "katakana" },
      { tab: "play", playMode: "words" },
      { tab: "play", playMode: "words", sentenceTrack: 2 },
      { tab: "play", playMode: "words", wordDirection: "en-to-romaji" },
      {
        tab: "play",
        playMode: "words",
        sentenceTrack: 2,
        wordDirection: "en-to-romaji",
      },
      { tab: "play", playMode: "sentences" },
      { tab: "play", playMode: "sentences", sentenceTrack: 2 },
      { tab: "play", playMode: "translate" },
      { tab: "play", playMode: "translate", sentenceTrack: 3 },
      { tab: "stats" },
      { tab: "leaderboard" },
      { tab: "leaderboard", leaderboardMode: "words" },
      { tab: "leaderboard", leaderboardMode: "sentences" },
      { tab: "leaderboard", leaderboardMode: "translate" },
    ];

    for (const route of routes) {
      const formatted = formatHashRoute(route);
      expect(parseHashRoute(formatted)).toEqual(route);
    }
  });
});
