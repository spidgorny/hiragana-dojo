import type { KanaSet } from "../data/kana";
import { VISUAL_GROUPS } from "../data/visualGroups";
import type { KanaMasteryStat } from "./deck";
import type { GameMode } from "./session";

export interface BadgeDefinition {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export const BADGE_DEFINITIONS: readonly BadgeDefinition[] = [
  {
    id: "first-clear",
    name: "First Clear",
    emoji: "🥋",
    description: "Complete your first Hiragana Dojo run.",
  },
  {
    id: "sub-90",
    name: "Sub-90s Sprint",
    emoji: "⚡",
    description: "Finish a Basic 46 Sprint or Daily under 90 seconds effective time.",
  },
  {
    id: "sub-60",
    name: "Sub-60s Sprint",
    emoji: "🔥",
    description: "Finish a Basic 46 Sprint or Daily under 60 seconds effective time.",
  },
  {
    id: "flawless",
    name: "Flawless Run",
    emoji: "💎",
    description: "Complete a full Sprint or Daily with 100% accuracy (0 mistakes).",
  },
  {
    id: "streak-3",
    name: "3-Day Streak",
    emoji: "🌱",
    description: "Complete at least one run 3 days in a row.",
  },
  {
    id: "streak-7",
    name: "7-Day Streak",
    emoji: "🏆",
    description: "Complete at least one run 7 days in a row.",
  },
  {
    id: "group-master",
    name: "Group Master",
    emoji: "👁️",
    description: "Master every kana in any visual lookalike family (<1s avg, ≥90% acc).",
  },
  {
    id: "dakuten-unlocked",
    name: "Voiced Path",
    emoji: "🔓",
    description: "Unlock the Dakuten & Handakuten (25) character set.",
  },
  {
    id: "combos-unlocked",
    name: "Combo Master",
    emoji: "🐉",
    description: "Unlock the Yōon Combos (33) character set.",
  },
] as const;

export const BADGE_BY_ID: Record<string, BadgeDefinition> = Object.fromEntries(
  BADGE_DEFINITIONS.map((b) => [b.id, b]),
);

export interface DojoRank {
  name: string;
  minXp: number;
  maxXp: number | null;
  colorClass: string;
}

export const DOJO_RANKS: readonly DojoRank[] = [
  { name: "White Belt", minXp: 0, maxXp: 300, colorClass: "bg-stone-200 text-stone-800" },
  { name: "Yellow Belt", minXp: 300, maxXp: 800, colorClass: "bg-yellow-200 text-yellow-900" },
  { name: "Orange Belt", minXp: 800, maxXp: 1800, colorClass: "bg-orange-200 text-orange-900" },
  { name: "Green Belt", minXp: 1800, maxXp: 3500, colorClass: "bg-emerald-200 text-emerald-900" },
  { name: "Blue Belt", minXp: 3500, maxXp: 6000, colorClass: "bg-sky-200 text-sky-900" },
  { name: "Brown Belt", minXp: 6000, maxXp: 10000, colorClass: "bg-amber-800 text-amber-50" },
  { name: "Black Belt", minXp: 10000, maxXp: 16000, colorClass: "bg-stone-900 text-stone-50" },
  { name: "Dojo Master", minXp: 16000, maxXp: null, colorClass: "bg-rose-700 text-rose-50" },
] as const;

export function getDojoRank(xp: number): {
  current: DojoRank;
  next: DojoRank | null;
  progressPct: number;
} {
  let idx = 0;
  for (let i = 0; i < DOJO_RANKS.length; i += 1) {
    if (xp >= DOJO_RANKS[i].minXp) idx = i;
  }
  const current = DOJO_RANKS[idx];
  const next = idx + 1 < DOJO_RANKS.length ? DOJO_RANKS[idx + 1] : null;
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  return { current, next, progressPct };
}

export interface UnlockedSets {
  dakuten: boolean;
  combo: boolean;
  unlockAllOverride: boolean;
}

export function evaluateSetUnlocks(
  mode: GameMode,
  kanaSet: KanaSet,
  accuracy: number,
  current: UnlockedSets,
): { next: UnlockedSets; message: string | null } {
  const isQualifyingRun = mode === "sprint" || mode === "daily";
  if (!isQualifyingRun || accuracy < 90) {
    return { next: current, message: null };
  }

  if (kanaSet === "basic" && !current.dakuten) {
    return {
      next: { ...current, dakuten: true },
      message: "Unlocked Dakuten & Handakuten (25 voiced kana)!",
    };
  }

  if (kanaSet === "dakuten" && !current.combo) {
    return {
      next: { ...current, combo: true },
      message: "Unlocked Yōon Combos (33 palatalized sounds)!",
    };
  }

  return { next: current, message: null };
}

export interface BadgeEvalContext {
  mode: GameMode;
  kanaSet: KanaSet;
  effectiveTimeMs: number;
  mistakes: number;
  correctCount: number;
  streakCurrent: number;
  kanaStats: Record<string, KanaMasteryStat>;
  unlockedSets: UnlockedSets;
  existingBadgeIds: readonly string[];
}

export function hasMasteredAnyGroup(
  kanaStats: Record<string, KanaMasteryStat>,
): boolean {
  return VISUAL_GROUPS.some((group) =>
    group.chars.every((ch) => {
      const s = kanaStats[ch];
      if (!s || s.attempts === 0) return false;
      return s.avgMs < 1000 && (s.attempts - s.mistakes) / s.attempts >= 0.9;
    }),
  );
}

export function evaluateNewBadges(ctx: BadgeEvalContext): BadgeDefinition[] {
  const existing = new Set(ctx.existingBadgeIds);
  const earned: BadgeDefinition[] = [];

  const grant = (id: string) => {
    if (existing.has(id)) return;
    const def = BADGE_BY_ID[id];
    if (def) {
      earned.push(def);
      existing.add(id);
    }
  };

  if (ctx.correctCount > 0) grant("first-clear");

  const isBasicFullRun =
    (ctx.mode === "sprint" || ctx.mode === "daily") &&
    ctx.kanaSet === "basic" &&
    ctx.correctCount >= 46;

  if (isBasicFullRun && ctx.effectiveTimeMs < 90_000) grant("sub-90");
  if (isBasicFullRun && ctx.effectiveTimeMs < 60_000) grant("sub-60");
  if (
    (ctx.mode === "sprint" || ctx.mode === "daily") &&
    ctx.correctCount > 0 &&
    ctx.mistakes === 0
  ) {
    grant("flawless");
  }

  if (ctx.streakCurrent >= 3) grant("streak-3");
  if (ctx.streakCurrent >= 7) grant("streak-7");
  if (hasMasteredAnyGroup(ctx.kanaStats)) grant("group-master");
  if (ctx.unlockedSets.dakuten) grant("dakuten-unlocked");
  if (ctx.unlockedSets.combo) grant("combos-unlocked");

  return earned;
}
