import type { FontStyle } from "../components/learn/VisualGroupGrid";
import type { UnlockedSets } from "../engine/badges";
import type { KanaMasteryStat } from "../engine/deck";
import type { Language } from "../i18n/translations";

export const STORAGE_KEY = "hiragana-dojo:v1";

export interface DailyStreak {
  current: number;
  best: number;
  lastDate: string | null; // YYYY-MM-DD
}

export interface BestSetAccuracy {
  basic: number | null;
  dakuten: number | null;
  combo: number | null;
  katakana: number | null;
}

export interface DojoState {
  version: 1;
  nickname: string;
  xp: number;
  totalRuns: number;
  streak: DailyStreak;
  kanaStats: Record<string, KanaMasteryStat>;
  wordStats: Record<string, KanaMasteryStat>;
  unlockedSets: UnlockedSets;
  bestAccuracy: BestSetAccuracy;
  badges: string[];
  fontStyle: FontStyle;
  speechEnabled: boolean;
  language?: Language;
}

function parseOptionalPercent(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.min(100, Math.max(0, value));
}

export function createDefaultState(): DojoState {
  return {
    version: 1,
    nickname: "Dojo Learner",
    xp: 0,
    totalRuns: 0,
    streak: { current: 0, best: 0, lastDate: null },
    kanaStats: {},
    wordStats: {},
    unlockedSets: {
      dakuten: false,
      combo: false,
      unlockAllOverride: false,
    },
    bestAccuracy: {
      basic: null,
      dakuten: null,
      combo: null,
      katakana: null,
    },
    badges: [],
    fontStyle: "print",
    speechEnabled: true,
  };
}

export function loadDojoState(
  storage: Storage | null = typeof window !== "undefined" ? window.localStorage : null,
): DojoState {
  const fallback = createDefaultState();
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DojoState>;
    if (!parsed || parsed.version !== 1) return fallback;

    return {
      version: 1,
      nickname: typeof parsed.nickname === "string" && parsed.nickname.trim()
        ? parsed.nickname.trim().slice(0, 32)
        : fallback.nickname,
      xp: typeof parsed.xp === "number" && parsed.xp >= 0 ? parsed.xp : 0,
      totalRuns: typeof parsed.totalRuns === "number" && parsed.totalRuns >= 0
        ? parsed.totalRuns
        : 0,
      streak: parsed.streak
        ? {
            current: Math.max(0, Number(parsed.streak.current) || 0),
            best: Math.max(0, Number(parsed.streak.best) || 0),
            lastDate: typeof parsed.streak.lastDate === "string"
              ? parsed.streak.lastDate
              : null,
          }
        : fallback.streak,
      kanaStats:
        parsed.kanaStats && typeof parsed.kanaStats === "object"
          ? parsed.kanaStats
          : {},
      wordStats:
        parsed.wordStats && typeof parsed.wordStats === "object"
          ? parsed.wordStats
          : {},
      unlockedSets: parsed.unlockedSets
        ? {
            dakuten: Boolean(parsed.unlockedSets.dakuten),
            combo: Boolean(parsed.unlockedSets.combo),
            unlockAllOverride: Boolean(parsed.unlockedSets.unlockAllOverride),
          }
        : fallback.unlockedSets,
      bestAccuracy:
        parsed.bestAccuracy && typeof parsed.bestAccuracy === "object"
          ? {
              basic: parseOptionalPercent(parsed.bestAccuracy.basic),
              dakuten: parseOptionalPercent(parsed.bestAccuracy.dakuten),
              combo: parseOptionalPercent(parsed.bestAccuracy.combo),
              katakana: parseOptionalPercent(parsed.bestAccuracy.katakana),
            }
          : fallback.bestAccuracy,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      fontStyle: parsed.fontStyle === "handwriting" ? "handwriting" : "print",
      speechEnabled:
        typeof parsed.speechEnabled === "boolean" ? parsed.speechEnabled : true,
      language:
        parsed.language === "ru" || parsed.language === "en"
          ? parsed.language
          : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveDojoState(
  state: DojoState,
  storage: Storage | null = typeof window !== "undefined" ? window.localStorage : null,
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetDojoState(
  storage: Storage | null = typeof window !== "undefined" ? window.localStorage : null,
): DojoState {
  const fresh = createDefaultState();
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return fresh;
}

function daysBetweenDateKeys(prevKey: string, nextKey: string): number {
  const [py, pm, pd] = prevKey.split("-").map(Number);
  const [ny, nm, nd] = nextKey.split("-").map(Number);
  const prevUtc = Date.UTC(py, (pm ?? 1) - 1, pd ?? 1);
  const nextUtc = Date.UTC(ny, (nm ?? 1) - 1, nd ?? 1);
  return Math.round((nextUtc - prevUtc) / 86_400_000);
}

export function updateDailyStreak(
  prev: DailyStreak,
  todayDateKey: string,
): DailyStreak {
  if (!prev.lastDate) {
    return { current: 1, best: Math.max(1, prev.best), lastDate: todayDateKey };
  }

  const diff = daysBetweenDateKeys(prev.lastDate, todayDateKey);
  if (diff <= 0) {
    return prev;
  }

  if (diff === 1) {
    const current = prev.current + 1;
    return {
      current,
      best: Math.max(prev.best, current),
      lastDate: todayDateKey,
    };
  }

  return {
    current: 1,
    best: Math.max(prev.best, 1),
    lastDate: todayDateKey,
  };
}
