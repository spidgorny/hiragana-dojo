import type { KanaEntry } from "../data/kana";
import type { GameMode } from "./session";

export interface KanaMasteryStat {
  attempts: number;
  mistakes: number;
  avgMs: number;
  box: number; // Leitner box 0..4
  lastSeenAt: number;
}

export const MAX_LEITNER_BOX = 4;
export const PROMOTE_MS_THRESHOLD = 1600;

export function shuffle<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function updateKanaStat(
  prev: KanaMasteryStat | undefined,
  ms: number,
  hadMistake: boolean,
  now: number = Date.now(),
  promoteMsThreshold: number = PROMOTE_MS_THRESHOLD,
): KanaMasteryStat {
  const clampedMs = Math.max(50, Math.min(ms, 30_000));
  if (!prev || prev.attempts === 0) {
    return {
      attempts: 1,
      mistakes: hadMistake ? 1 : 0,
      avgMs: clampedMs,
      box: !hadMistake && clampedMs < promoteMsThreshold ? 1 : 0,
      lastSeenAt: now,
    };
  }

  const attempts = prev.attempts + 1;
  const mistakes = prev.mistakes + (hadMistake ? 1 : 0);
  // Exponential moving average emphasizing recent speed
  const avgMs = Math.round(prev.avgMs * 0.6 + clampedMs * 0.4);

  let box = prev.box;
  if (hadMistake) {
    box = 0;
  } else if (clampedMs < promoteMsThreshold) {
    box = Math.min(MAX_LEITNER_BOX, box + 1);
  }

  return { attempts, mistakes, avgMs, box, lastSeenAt: now };
}

export function getKanaWeight(stat: KanaMasteryStat | undefined): number {
  if (!stat || stat.attempts === 0) return 6;
  const boxFactor = MAX_LEITNER_BOX + 1 - stat.box; // 5 for box 0 -> 1 for box 4
  const speedFactor = Math.min(3, Math.max(0.6, stat.avgMs / 1000));
  const errorRate = stat.mistakes / Math.max(1, stat.attempts);
  const errorFactor = 1 + errorRate * 2.5;
  return boxFactor * speedFactor * errorFactor;
}

export function pickAdaptiveNext(
  pool: readonly KanaEntry[],
  stats: Record<string, KanaMasteryStat>,
  lastChar?: string,
  rng: () => number = Math.random,
): KanaEntry {
  if (pool.length === 0) {
    throw new Error("Cannot pick from an empty kana pool");
  }
  if (pool.length === 1) return pool[0];

  const candidates = lastChar
    ? pool.filter((entry) => entry.char !== lastChar)
    : pool;
  const activePool = candidates.length > 0 ? candidates : pool;

  const weights = activePool.map((entry) => getKanaWeight(stats[entry.char]));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  let roll = rng() * totalWeight;
  for (let i = 0; i < activePool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) {
      return activePool[i];
    }
  }
  return activePool[activePool.length - 1];
}

export function buildSessionQueue(
  mode: GameMode,
  pool: readonly KanaEntry[],
  rng: () => number = Math.random,
): KanaEntry[] {
  if (mode === "mastery" || mode === "blitz") {
    return [];
  }
  return shuffle(pool, rng);
}

export function requeueEntry<T>(
  queue: readonly T[],
  entry: T,
  offset = 3,
): T[] {
  const next = [...queue];
  const insertAt = Math.min(next.length, Math.max(1, offset));
  next.splice(insertAt, 0, entry);
  return next;
}
