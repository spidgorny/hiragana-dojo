import { useEffect, useRef } from "react";
import {
  Award,
  Flame,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { KANA_BY_CHAR, type KanaSet } from "../../data/kana";
import type { BadgeDefinition, UnlockedSets } from "../../engine/badges";
import {
  MISTAKE_PENALTY_MS,
  formatSeconds,
  isWordBasedMode,
  type GameMode,
  type SlowestKanaItem,
} from "../../engine/session";
import { useI18n } from "../../i18n/context";
import { BADGE_TRANSLATIONS_RU } from "../../i18n/translations";
import type { BestSetAccuracy } from "../../store/storage";

export interface RunSummary {
  mode: GameMode;
  kanaSet: KanaSet;
  isCustom?: boolean;
  elapsedMs: number;
  mistakes: number;
  effectiveTimeMs: number;
  correctCount: number;
  accuracy: number;
  kpm: number;
  xpEarned: number;
  isNewPb: boolean;
  previousBestMs?: number;
  slowest: SlowestKanaItem[];
  newBadges: BadgeDefinition[];
  unlockedSetMessage?: string | null;
  unlockedSet?: "dakuten" | "combo" | null;
}

interface ResultsDialogProps {
  summary: RunSummary | null;
  unlockedSets: UnlockedSets;
  bestAccuracy: BestSetAccuracy;
  fontClass: string;
  onClose: () => void;
  onRetry: () => void;
  onDrillSlowest: (chars: string[]) => void;
  onViewLeaderboard: () => void;
  onTrySentences?: () => void;
}

export function ResultsDialog({
  summary,
  unlockedSets,
  bestAccuracy,
  fontClass,
  onClose,
  onRetry,
  onDrillSlowest,
  onViewLeaderboard,
  onTrySentences,
}: ResultsDialogProps) {
  const { lang, t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const modeLabel = (m: GameMode) => {
    switch (m) {
      case "sprint":
        return t.modeSprint;
      case "mastery":
        return t.modeMastery;
      case "lookalike":
        return t.modeLookalike;
      case "blitz":
        return t.modeBlitz;
      case "daily":
        return t.modeDaily;
      case "words":
        return t.modeWords;
      case "sentences":
        return t.modeSentences;
      case "translate":
        return t.modeTranslate;
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (summary && !dialog.open) {
      dialog.showModal();
    } else if (!summary && dialog.open) {
      dialog.close();
    }
  }, [summary]);

  // R shortcut for instant retry while dialog is open
  useEffect(() => {
    if (!summary) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        onRetry();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [summary, onRetry]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto w-[min(92vw,540px)] rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 shadow-2xl dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
    >
      {summary && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold">{t.runComplete}</h2>
                {summary.isNewPb && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    <Trophy className="h-3.5 w-3.5" />
                    {t.newPersonalBest}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs uppercase tracking-wide text-stone-500 dark:text-stone-400">
                {t.modeLabel}: {modeLabel(summary.mode)} · +{summary.xpEarned} {t.xpEarnedSuffix}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeResults}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Primary metrics */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-emerald-50 p-3 text-center dark:bg-emerald-950/40">
              <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                {summary.mode === "blitz" ? t.hitsCard : t.finalTimeCard}
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-emerald-900 dark:text-emerald-100">
                {summary.mode === "blitz"
                  ? summary.correctCount
                  : formatSeconds(summary.effectiveTimeMs)}
              </p>
              {summary.mode !== "blitz" && summary.mistakes > 0 && (
                <p className="text-[10px] text-rose-600 dark:text-rose-400">
                  {t.inclLabel} +{Math.round((summary.mistakes * MISTAKE_PENALTY_MS) / 1000)}s
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-stone-100 p-3 text-center dark:bg-stone-800">
              <p className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
                {t.paceCard}
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold">
                {summary.kpm.toFixed(1)}
              </p>
              <p className="text-[10px] text-stone-500">
                {isWordBasedMode(summary.mode) ? "WPM" : "KPM"}
              </p>
            </div>

            <div className="rounded-2xl bg-stone-100 p-3 text-center dark:bg-stone-800">
              <p className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
                {t.accuracyCard}
              </p>
              <p
                className={`mt-0.5 font-mono text-xl font-bold ${
                  summary.accuracy >= 90
                    ? "text-emerald-700 dark:text-emerald-400"
                    : summary.accuracy >= 75
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {summary.accuracy.toFixed(1)}%
              </p>
              <p className="text-[10px] text-stone-500">
                {summary.mistakes} {summary.mistakes === 1 ? t.missSingular : t.missPlural}
              </p>
            </div>

            <div className="rounded-2xl bg-stone-100 p-3 text-center dark:bg-stone-800">
              <p className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
                {t.xpGainCard}
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-amber-600 dark:text-amber-400">
                +{summary.xpEarned}
              </p>
              <p className="text-[10px] text-stone-500">Dojo XP</p>
            </div>
          </div>

          {summary.unlockedSetMessage ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
              <Sparkles className="h-4 w-4 shrink-0" />
              {summary.unlockedSet === "dakuten"
                ? t.unlockedDakutenMsg
                : summary.unlockedSet === "combo"
                  ? t.unlockedComboMsg
                  : summary.unlockedSetMessage}
            </div>
          ) : (() => {
            let targetLabel: string | null = null;
            let requiredSet: KanaSet = "basic";
            let bestQualifying: number | null = null;

            if (!unlockedSets.dakuten && !unlockedSets.unlockAllOverride) {
              targetLabel = t.setDakuten;
              requiredSet = "basic";
              bestQualifying = bestAccuracy.basic;
            } else if (
              !unlockedSets.combo &&
              !unlockedSets.unlockAllOverride &&
              summary.kanaSet === "dakuten"
            ) {
              targetLabel = t.setCombo;
              requiredSet = "dakuten";
              bestQualifying = bestAccuracy.dakuten;
            }

            if (!targetLabel) return null;

            const isQualifying =
              !isWordBasedMode(summary.mode) &&
              !summary.isCustom &&
              summary.kanaSet === requiredSet &&
              (summary.mode === "sprint" || summary.mode === "daily");

            if (isWordBasedMode(summary.mode)) return null;

            if (isQualifying && summary.accuracy < 90) {
              const barPct = Math.min(100, (summary.accuracy / 90) * 100);
              return (
                <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-700 dark:border-stone-700 dark:bg-stone-800/70 dark:text-stone-300">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                      {t.unlockProgressTitle} {targetLabel}: {summary.accuracy.toFixed(1)}% / 90% {t.neededLabel}
                    </span>
                    {bestQualifying !== null && bestQualifying > summary.accuracy && (
                      <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400">
                        {t.bestLabel}: {bestQualifying.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            }

            if (!isQualifying) {
              return (
                <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-700 dark:border-stone-700 dark:bg-stone-800/70 dark:text-stone-300">
                  {t.qualifyingNoticeStart}{" "}
                  <strong className="font-mono">{summary.accuracy.toFixed(1)}%</strong>{" "}
                  {t.qualifyingNoticeMid} <strong>{modeLabel(summary.mode)}</strong>.{" "}
                  {targetLabel} {t.qualifyingNoticeEnd}
                  {bestQualifying !== null && (
                    <span className="ml-1 font-mono text-stone-500 dark:text-stone-400">
                      {t.bestQualifyingLabel}: {bestQualifying.toFixed(1)}%.
                    </span>
                  )}
                </div>
              );
            }

            return null;
          })()}

          {summary.newBadges.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                <Award className="h-3.5 w-3.5" />
                {t.badgesEarned}
              </p>
              <div className="flex flex-wrap gap-2">
                {summary.newBadges.map((b) => {
                  const name =
                    lang === "ru"
                      ? (BADGE_TRANSLATIONS_RU[b.id]?.name ?? b.name)
                      : b.name;
                  return (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
                    >
                      <span>{b.emoji}</span>
                      {name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {summary.slowest.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                {isWordBasedMode(summary.mode) ? t.slowestWords : t.slowestChars}
              </p>
              <ul className="space-y-1.5">
                {summary.slowest.map((item) => {
                  const entry = isWordBasedMode(summary.mode)
                    ? undefined
                    : KANA_BY_CHAR.get(item.char);
                  return (
                    <li
                      key={item.char}
                      className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs dark:border-stone-700 dark:bg-stone-800/70"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          lang="ja"
                          className={`${fontClass} text-xl leading-none font-semibold`}
                        >
                          {item.char}
                        </span>
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {item.romaji}
                          </span>
                          {entry ? (
                            <p className="truncate text-[11px] text-stone-500 dark:text-stone-400">
                              {entry.mnemonic}
                            </p>
                          ) : item.gloss ? (
                            <p className="truncate text-[11px] text-stone-500 dark:text-stone-400">
                              {item.gloss}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-stone-600 dark:text-stone-300">
                        {item.avgMs}ms
                        {item.mistakes > 0 && (
                          <span className="ml-1 font-semibold text-rose-600 dark:text-rose-400">
                            · {item.mistakes}× {t.missTag}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={onViewLeaderboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Trophy className="h-3.5 w-3.5" />
              {t.leaderboardBtn}
            </button>
            {onTrySentences &&
              !isWordBasedMode(summary.mode) &&
              (summary.unlockedSet === "dakuten" ||
                summary.unlockedSetMessage?.includes("Dakuten") ||
                ((summary.mode === "sprint" || summary.mode === "daily") &&
                  summary.kanaSet === "basic" &&
                  summary.accuracy >= 90)) && (
                <button
                  type="button"
                  onClick={onTrySentences}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  <MessageSquareText className="h-3.5 w-3.5" />
                  {t.trySentencesBtn}
                </button>
              )}
            {!isWordBasedMode(summary.mode) && summary.slowest.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onDrillSlowest(summary.slowest.map((s) => s.char))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
              >
                <Flame className="h-3.5 w-3.5" />
                {t.drillSlowestBtn} {summary.slowest.length}
              </button>
            )}
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.retryBtn}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
