import { Ghost, Timer, TriangleAlert } from "lucide-react";
import {
  BLITZ_DURATION_MS,
  formatSeconds,
  getGhostStatus,
  type GameMode,
} from "../../engine/session";
import { useI18n } from "../../i18n/context";
import { formatSignedDeltaLocalized } from "../../i18n/translations";

interface GhostProgressBarProps {
  mode: GameMode;
  completedCount: number;
  targetCount: number;
  elapsedMs: number;
  mistakes: number;
  accuracy: number | null;
  ghostSplits?: readonly number[];
}

export function GhostProgressBar({
  mode,
  completedCount,
  targetCount,
  elapsedMs,
  mistakes,
  accuracy,
  ghostSplits,
}: GhostProgressBarProps) {
  const { lang, t } = useI18n();
  const isBlitz = mode === "blitz";
  const progressPct = isBlitz
    ? Math.min(100, (elapsedMs / BLITZ_DURATION_MS) * 100)
    : targetCount > 0
      ? Math.min(100, (completedCount / targetCount) * 100)
      : 0;

  const ghost =
    (mode === "sprint" || mode === "daily") && targetCount > 0
      ? getGhostStatus(ghostSplits, completedCount, elapsedMs)
      : null;

  const ghostPct =
    ghost && targetCount > 0
      ? Math.min(100, (ghost.ghostIndex / targetCount) * 100)
      : null;

  const timeDisplay = isBlitz
    ? formatSeconds(Math.max(0, BLITZ_DURATION_MS - elapsedMs))
    : formatSeconds(elapsedMs);

  const accuracyClass =
    accuracy === null
      ? ""
      : accuracy >= 90
        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
        : accuracy >= 75
          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300";

  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100">
            {isBlitz ? `${completedCount} ${t.hitLabel}` : `${completedCount} / ${targetCount}`}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-stone-700 dark:text-stone-300">
            <Timer className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {timeDisplay}
          </span>
          {accuracy !== null && (
            <span
              title={t.currentRunAccTitle}
              className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${accuracyClass}`}
            >
              {accuracy.toFixed(1)}%
            </span>
          )}
          {mistakes > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <TriangleAlert className="h-3 w-3" />
              {mistakes} ({mistakes * 3}s {t.penLabel})
            </span>
          )}
        </div>

        {ghost && completedCount > 0 && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
              ghost.deltaMs < -50
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : ghost.deltaMs > 50
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                  : "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
            }`}
          >
            <Ghost className="h-3 w-3" />
            PB {formatSignedDeltaLocalized(ghost.deltaMs, lang)}
          </span>
        )}
      </div>

      {/* Progress track + PB ghost marker */}
      <div className="relative h-2.5 w-full overflow-visible rounded-full bg-stone-200 dark:bg-stone-800">
        <div
          className={`h-full rounded-full transition-[width] duration-150 ${
            isBlitz ? "bg-amber-500" : "bg-emerald-500"
          }`}
          style={{ width: `${progressPct}%` }}
        />

        {ghostPct !== null && (
          <div
            className="pointer-events-none absolute -top-1.5 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${ghostPct}%` }}
            title={t.pbGhostTitle}
          >
            <span className="h-5 w-1 rounded-full bg-stone-900/70 ring-2 ring-white dark:bg-stone-100/80 dark:ring-stone-900" />
          </div>
        )}
      </div>
    </div>
  );
}
