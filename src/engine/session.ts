export type GameMode =
  | "sprint"
  | "mastery"
  | "lookalike"
  | "blitz"
  | "daily"
  | "words"
  | "sentences"
  | "translate";

export function isSentenceMode(mode: GameMode): boolean {
  return mode === "sentences" || mode === "translate";
}

export function isWordBasedMode(mode: GameMode): boolean {
  return mode === "words" || mode === "sentences" || mode === "translate";
}

export const MISTAKE_PENALTY_MS = 3000;
export const BLITZ_DURATION_MS = 60_000;

export interface AnswerSample {
  char: string;
  romaji: string;
  gloss?: string;
  ms: number;
  hadMistake: boolean;
  elapsedAtFinishMs: number;
}

export function computeEffectiveTimeMs(
  elapsedMs: number,
  mistakes: number,
): number {
  return Math.max(0, Math.round(elapsedMs)) + Math.max(0, mistakes) * MISTAKE_PENALTY_MS;
}

export function computeAccuracyPercent(
  correctCount: number,
  mistakes: number,
): number {
  const total = correctCount + mistakes;
  if (total <= 0) return 100;
  return Math.round((correctCount / total) * 1000) / 10;
}

export function computeSetAccuracyPercent(
  chars: readonly string[],
  kanaStats: Record<string, { attempts: number; mistakes: number }>,
): number | null {
  let totalAttempts = 0;
  let totalMistakes = 0;
  for (const ch of chars) {
    const stat = kanaStats[ch];
    if (!stat) continue;
    totalAttempts += Math.max(0, stat.attempts);
    totalMistakes += Math.max(0, stat.mistakes);
  }
  if (totalAttempts <= 0) return null;
  const pct = Math.round(((totalAttempts - totalMistakes) / totalAttempts) * 1000) / 10;
  return Math.min(100, Math.max(0, pct));
}

export function computeKpm(correctCount: number, elapsedMs: number): number {
  if (correctCount <= 0 || elapsedMs <= 0) return 0;
  return Math.round((correctCount / (elapsedMs / 60_000)) * 10) / 10;
}

export function computeRollingKpmSeries(
  samples: readonly AnswerSample[],
  windowSize = 5,
): number[] {
  if (samples.length === 0) return [];
  const size = Math.max(1, windowSize);
  const series: number[] = [];

  for (let i = 0; i < samples.length; i += 1) {
    const startIdx = Math.max(0, i - size + 1);
    const slice = samples.slice(startIdx, i + 1);
    const totalMs = slice.reduce((sum, s) => sum + Math.max(80, s.ms), 0);
    const kpm = Math.round((slice.length / (totalMs / 60_000)) * 10) / 10;
    series.push(kpm);
  }
  return series;
}

export function computeComboMultiplier(combo: number): number {
  return Math.min(5, 1 + Math.floor(Math.max(0, combo) / 5));
}

export function computeAnswerXp(
  ms: number,
  combo: number,
  hadMistake: boolean,
): number {
  if (hadMistake) return 0;
  const multiplier = computeComboMultiplier(combo);
  const speedBonus = ms < 800 ? 5 : ms < 1400 ? 2 : 0;
  return 10 * multiplier + speedBonus;
}

export interface SlowestKanaItem {
  char: string;
  romaji: string;
  gloss?: string;
  avgMs: number;
  mistakes: number;
}

export function computeSlowestKana(
  samples: readonly AnswerSample[],
  limit = 5,
): SlowestKanaItem[] {
  const byChar = new Map<
    string,
    { romaji: string; gloss?: string; totalMs: number; count: number; mistakes: number }
  >();

  for (const s of samples) {
    const prev = byChar.get(s.char);
    if (prev) {
      prev.totalMs += s.ms;
      prev.count += 1;
      prev.mistakes += s.hadMistake ? 1 : 0;
    } else {
      byChar.set(s.char, {
        romaji: s.romaji,
        gloss: s.gloss,
        totalMs: s.ms,
        count: 1,
        mistakes: s.hadMistake ? 1 : 0,
      });
    }
  }

  return Array.from(byChar.entries())
    .map(([char, stats]) => ({
      char,
      romaji: stats.romaji,
      gloss: stats.gloss,
      avgMs: Math.round(stats.totalMs / stats.count),
      mistakes: stats.mistakes,
    }))
    .sort((a, b) => {
      if (b.mistakes !== a.mistakes) return b.mistakes - a.mistakes;
      return b.avgMs - a.avgMs;
    })
    .slice(0, limit);
}

/**
 * Computes where a Personal Best ghost run is at `elapsedMs` and whether
 * the current player is ahead (negative deltaMs) or behind (positive deltaMs)
 * at `completedCount`.
 */
export function getGhostStatus(
  ghostSplits: readonly number[] | undefined,
  completedCount: number,
  elapsedMs: number,
): { ghostIndex: number; deltaMs: number } | null {
  if (!ghostSplits || ghostSplits.length === 0) return null;

  let ghostIndex = 0;
  for (let i = 0; i < ghostSplits.length; i += 1) {
    if (ghostSplits[i] <= elapsedMs) {
      ghostIndex = i + 1;
    } else {
      break;
    }
  }

  const refIdx = Math.min(ghostSplits.length - 1, Math.max(0, completedCount - 1));
  const deltaMs =
    completedCount === 0
      ? 0
      : Math.round(elapsedMs - ghostSplits[refIdx]);

  return { ghostIndex, deltaMs };
}

export function formatSeconds(ms: number): string {
  const safe = Math.max(0, ms);
  const seconds = safe / 1000;
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const rem = (seconds % 60).toFixed(1).padStart(4, "0");
    return `${mins}:${rem}`;
  }
  return `${seconds.toFixed(1)}s`;
}

export function formatSignedDelta(deltaMs: number): string {
  const absSec = (Math.abs(deltaMs) / 1000).toFixed(1);
  if (deltaMs < -50) return `-${absSec}s ahead`;
  if (deltaMs > 50) return `+${absSec}s behind`;
  return "Even pace";
}
