import type { KanaSet } from "../data/kana";
import { KATAKANA_GROUP_BY_ID } from "../data/katakana";
import type { SentenceTrack } from "../data/sentences";
import type { WordDirection } from "../data/words";
import { VISUAL_GROUP_BY_ID } from "../data/visualGroups";
import type { Language } from "../i18n/translations";
import { isWordBasedMode, type GameMode } from "./session";

export type TabId = "learn" | "play" | "stats" | "leaderboard";

export interface HashRoute {
  tab: TabId;
  learnSet?: KanaSet;
  learnGroupId?: string;
  playMode?: GameMode;
  playSet?: KanaSet;
  sentenceTrack?: SentenceTrack;
  wordDirection?: WordDirection;
  leaderboardMode?: GameMode;
  lang?: Language;
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function parseKanaSet(value: string | null | undefined): KanaSet | undefined {
  if (!value) return undefined;
  switch (value.trim().toLowerCase()) {
    case "basic":
    case "hiragana":
      return "basic";
    case "katakana":
    case "kata":
      return "katakana";
    case "dakuten":
      return "dakuten";
    case "combo":
    case "combos":
      return "combo";
    default:
      return undefined;
  }
}

function parseGameMode(value: string | null | undefined): GameMode | undefined {
  if (!value) return undefined;
  switch (value.trim().toLowerCase()) {
    case "sprint":
      return "sprint";
    case "mastery":
      return "mastery";
    case "lookalike":
    case "lookalikes":
      return "lookalike";
    case "blitz":
      return "blitz";
    case "daily":
      return "daily";
    case "words":
    case "word":
    case "vocab":
      return "words";
    case "sentences":
    case "sentence":
      return "sentences";
    case "translate":
    case "recall":
    case "en-romaji":
      return "translate";
    default:
      return undefined;
  }
}

function parseWordDirection(
  value: string | null | undefined,
): WordDirection | undefined {
  if (!value) return undefined;
  switch (value.trim().toLowerCase()) {
    case "en":
    case "en-to-romaji":
    case "english":
      return "en-to-romaji";
    case "jp":
    case "kana":
    case "jp-to-romaji":
      return "jp-to-romaji";
    default:
      return undefined;
  }
}

function parseSentenceTrack(
  value: string | null | undefined,
): SentenceTrack | undefined {
  if (!value) return undefined;
  switch (value.trim().toLowerCase()) {
    case "progressive":
    case "all":
      return "progressive";
    case "1":
    case "l1":
    case "level1":
      return 1;
    case "2":
    case "l2":
    case "level2":
      return 2;
    case "3":
    case "l3":
    case "level3":
      return 3;
    default:
      return undefined;
  }
}

function parseLanguage(value: string | null | undefined): Language | undefined {
  if (!value) return undefined;
  switch (value.trim().toLowerCase()) {
    case "en":
      return "en";
    case "ru":
      return "ru";
    default:
      return undefined;
  }
}

function isVisualGroupId(value: string): boolean {
  return Object.prototype.hasOwnProperty.call(VISUAL_GROUP_BY_ID, value);
}

function isKatakanaGroupId(value: string): boolean {
  return Object.prototype.hasOwnProperty.call(KATAKANA_GROUP_BY_ID, value);
}

function applyGroupId(route: HashRoute, groupId: string | null | undefined): void {
  if (!groupId) return;
  const normalized = groupId.trim().toLowerCase();
  if (isVisualGroupId(normalized)) {
    route.learnSet = "basic";
    route.learnGroupId = normalized;
  } else if (isKatakanaGroupId(normalized)) {
    route.learnSet = "katakana";
    route.learnGroupId = normalized;
  }
}

export function parseHashRoute(rawHash: string): HashRoute {
  const withoutHash = rawHash.trim().replace(/^#/, "");
  const queryIndex = withoutHash.indexOf("?");
  const rawPath = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const rawQuery = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "";
  const params = new URLSearchParams(rawQuery);

  const segments = rawPath
    .split("/")
    .map((s) => safeDecode(s).trim().toLowerCase())
    .filter((s) => s.length > 0);

  const lang = parseLanguage(params.get("lang"));
  const withLang = (route: HashRoute): HashRoute =>
    lang ? { ...route, lang } : route;

  if (segments.length === 0) {
    return withLang({ tab: "learn" });
  }

  const [seg0, seg1, seg2] = segments;

  if (seg0 === "learn") {
    const route: HashRoute = { tab: "learn" };
    if (seg1) {
      const set = parseKanaSet(seg1);
      if (set) {
        route.learnSet = set;
      } else {
        applyGroupId(route, seg1);
      }
    }
    if (seg2) {
      applyGroupId(route, seg2);
    }
    const querySet = parseKanaSet(params.get("set"));
    if (querySet) route.learnSet = querySet;
    applyGroupId(route, params.get("group"));
    return withLang(route);
  }

  if (seg0 === "play") {
    const route: HashRoute = { tab: "play" };
    if (seg1) {
      const mode = parseGameMode(seg1);
      if (mode) {
        route.playMode = mode;
        if (seg2) {
          if (isWordBasedMode(mode)) {
            const track = parseSentenceTrack(seg2);
            if (track !== undefined) {
              route.sentenceTrack = track;
            } else if (mode === "words") {
              const dir = parseWordDirection(seg2);
              if (dir) route.wordDirection = dir;
            }
          } else {
            const set = parseKanaSet(seg2);
            if (set) route.playSet = set;
          }
        }
        if (mode === "words" && segments[3]) {
          const dir = parseWordDirection(segments[3]);
          if (dir) route.wordDirection = dir;
        }
      } else {
        const set = parseKanaSet(seg1);
        if (set) route.playSet = set;
      }
    }
    const queryMode = parseGameMode(params.get("mode"));
    if (queryMode) route.playMode = queryMode;
    const querySet = parseKanaSet(params.get("set"));
    if (querySet) route.playSet = querySet;
    const queryTrack =
      parseSentenceTrack(params.get("track")) ??
      parseSentenceTrack(params.get("level"));
    if (queryTrack !== undefined) route.sentenceTrack = queryTrack;
    const queryDir = parseWordDirection(params.get("dir"));
    if (queryDir) route.wordDirection = queryDir;
    return withLang(route);
  }

  if (seg0 === "stats" || seg0 === "progress" || seg0 === "badges") {
    return withLang({ tab: "stats" });
  }

  if (seg0 === "leaderboard" || seg0 === "board" || seg0 === "scores") {
    const route: HashRoute = { tab: "leaderboard" };
    const mode = parseGameMode(seg1);
    if (mode) route.leaderboardMode = mode;
    const queryMode = parseGameMode(params.get("mode"));
    if (queryMode) route.leaderboardMode = queryMode;
    return withLang(route);
  }

  // Direct shorthands
  const shorthandMode = parseGameMode(seg0);
  if (shorthandMode) {
    const route: HashRoute = { tab: "play", playMode: shorthandMode };
    if (seg1) {
      if (isWordBasedMode(shorthandMode)) {
        const track = parseSentenceTrack(seg1);
        if (track !== undefined) {
          route.sentenceTrack = track;
        } else if (shorthandMode === "words") {
          const dir = parseWordDirection(seg1);
          if (dir) route.wordDirection = dir;
        }
      } else {
        const set = parseKanaSet(seg1);
        if (set) route.playSet = set;
      }
    }
    if (shorthandMode === "words" && seg2) {
      const dir = parseWordDirection(seg2);
      if (dir) route.wordDirection = dir;
    }
    const querySet = parseKanaSet(params.get("set"));
    if (querySet) route.playSet = querySet;
    const queryTrack =
      parseSentenceTrack(params.get("track")) ??
      parseSentenceTrack(params.get("level"));
    if (queryTrack !== undefined) route.sentenceTrack = queryTrack;
    const queryDir = parseWordDirection(params.get("dir"));
    if (queryDir) route.wordDirection = queryDir;
    return withLang(route);
  }

  const shorthandSet = parseKanaSet(seg0);
  if (shorthandSet) {
    const route: HashRoute = { tab: "learn", learnSet: shorthandSet };
    if (seg1) applyGroupId(route, seg1);
    return withLang(route);
  }

  if (isVisualGroupId(seg0)) {
    return withLang({ tab: "learn", learnSet: "basic", learnGroupId: seg0 });
  }

  if (isKatakanaGroupId(seg0)) {
    return withLang({ tab: "learn", learnSet: "katakana", learnGroupId: seg0 });
  }

  return withLang({ tab: "learn" });
}

export function formatHashRoute(route: HashRoute): string {
  switch (route.tab) {
    case "learn": {
      if (route.learnGroupId) return `#learn/${route.learnGroupId}`;
      if (route.learnSet && route.learnSet !== "basic") {
        return `#learn/${route.learnSet}`;
      }
      return "#learn";
    }
    case "play": {
      if (route.playMode === "words") {
        const track =
          route.sentenceTrack && route.sentenceTrack !== "progressive"
            ? String(route.sentenceTrack)
            : null;
        const isEn = route.wordDirection === "en-to-romaji";
        if (track && isEn) return `#play/words/${track}?dir=en`;
        if (track) return `#play/words/${track}`;
        if (isEn) return "#play/words/en";
        return "#play/words";
      }
      if (route.playMode && isWordBasedMode(route.playMode)) {
        if (route.sentenceTrack && route.sentenceTrack !== "progressive") {
          return `#play/${route.playMode}/${route.sentenceTrack}`;
        }
        return `#play/${route.playMode}`;
      }
      const mode = route.playMode ?? "sprint";
      if (mode === "sprint" && (!route.playSet || route.playSet === "basic")) {
        return "#play";
      }
      if (mode !== "lookalike" && route.playSet && route.playSet !== "basic") {
        return `#play/${mode}/${route.playSet}`;
      }
      return `#play/${mode}`;
    }
    case "stats":
      return "#stats";
    case "leaderboard": {
      if (route.leaderboardMode && route.leaderboardMode !== "sprint") {
        return `#leaderboard/${route.leaderboardMode}`;
      }
      return "#leaderboard";
    }
  }
}
