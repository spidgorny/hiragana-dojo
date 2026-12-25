import type { KanaSet } from "../data/kana";
import type { GameMode } from "../engine/session";

export interface ScoreEntry {
  id: string;
  nickname: string;
  mode: GameMode;
  set: KanaSet;
  dateKey: string; // YYYY-MM-DD
  createdAt: number;
  elapsedMs: number;
  mistakes: number;
  effectiveTimeMs: number;
  correctCount: number;
  accuracy: number;
  kpm: number;
  ghostSplits?: number[];
}

export interface ListScoresOptions {
  dateKey?: string;
  limit?: number;
}

/**
 * Backend-ready leaderboard interface.
 * v1 uses LocalScoreStore; a shared online board can implement this same
 * contract (e.g. Cloudflare D1 / Supabase) with zero UI changes.
 */
export interface ScoreStore {
  listScores(mode: GameMode, opts?: ListScoresOptions): Promise<ScoreEntry[]>;
  submitScore(entry: ScoreEntry): Promise<{
    isNewPersonalBest: boolean;
    previousBest: ScoreEntry | null;
    rank: number;
  }>;
  getPersonalBest(mode: GameMode, opts?: { dateKey?: string }): Promise<ScoreEntry | null>;
  clearScores?(): Promise<void>;
}
