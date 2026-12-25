import type { GameMode } from "../engine/session";
import type { ListScoresOptions, ScoreEntry, ScoreStore } from "./scoreStore";

export const SCORES_STORAGE_KEY = "hiragana-dojo:scores:v1";
const MAX_SCORES_PER_MODE = 10;

type ScoresMap = Partial<Record<GameMode, ScoreEntry[]>>;

function sortScores(mode: GameMode, scores: ScoreEntry[]): ScoreEntry[] {
  return [...scores].sort((a, b) => {
    if (mode === "blitz") {
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return a.createdAt - b.createdAt;
    }
    if (a.effectiveTimeMs !== b.effectiveTimeMs) {
      return a.effectiveTimeMs - b.effectiveTimeMs;
    }
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return a.createdAt - b.createdAt;
  });
}

function isBetterScore(mode: GameMode, candidate: ScoreEntry, current: ScoreEntry): boolean {
  if (mode === "blitz") {
    if (candidate.correctCount !== current.correctCount) {
      return candidate.correctCount > current.correctCount;
    }
    return candidate.accuracy > current.accuracy;
  }
  if (candidate.effectiveTimeMs !== current.effectiveTimeMs) {
    return candidate.effectiveTimeMs < current.effectiveTimeMs;
  }
  return candidate.accuracy > current.accuracy;
}

export class LocalScoreStore implements ScoreStore {
  private readonly storage: Storage | null;

  constructor(
    storage: Storage | null = typeof window !== "undefined" ? window.localStorage : null,
  ) {
    this.storage = storage;
  }

  private readAll(): ScoresMap {
    if (!this.storage) return {};
    try {
      const raw = this.storage.getItem(SCORES_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as ScoresMap) : {};
    } catch {
      return {};
    }
  }

  private writeAll(map: ScoresMap): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(SCORES_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // ignore storage errors
    }
  }

  async listScores(mode: GameMode, opts?: ListScoresOptions): Promise<ScoreEntry[]> {
    const all = this.readAll();
    let list = sortScores(mode, all[mode] ?? []);
    if (opts?.dateKey) {
      list = list.filter((s) => s.dateKey === opts.dateKey);
    }
    return list.slice(0, opts?.limit ?? MAX_SCORES_PER_MODE);
  }

  async getPersonalBest(
    mode: GameMode,
    opts?: { dateKey?: string },
  ): Promise<ScoreEntry | null> {
    const list = await this.listScores(mode, {
      dateKey: opts?.dateKey,
      limit: 1,
    });
    return list[0] ?? null;
  }

  async submitScore(entry: ScoreEntry): Promise<{
    isNewPersonalBest: boolean;
    previousBest: ScoreEntry | null;
    rank: number;
  }> {
    const all = this.readAll();
    const current = sortScores(entry.mode, all[entry.mode] ?? []);
    const previousBest = current[0] ?? null;
    const isNewPersonalBest =
      !previousBest || isBetterScore(entry.mode, entry, previousBest);

    // Preserve full top 10 per mode (for daily, keep top 10 overall)
    const merged = sortScores(entry.mode, [...current, entry]).slice(
      0,
      MAX_SCORES_PER_MODE,
    );
    const rank = merged.findIndex((s) => s.id === entry.id) + 1;

    all[entry.mode] = merged;
    this.writeAll(all);

    return {
      isNewPersonalBest,
      previousBest,
      rank: rank > 0 ? rank : merged.length + 1,
    };
  }

  async clearScores(): Promise<void> {
    if (!this.storage) return;
    try {
      this.storage.removeItem(SCORES_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

export const defaultScoreStore: ScoreStore = new LocalScoreStore();
