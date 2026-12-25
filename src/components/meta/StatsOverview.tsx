import { useState } from "react";
import { Flame, Lock, ShieldCheck, Trash2, Unlock } from "lucide-react";
import {
  BASIC_KANA,
  COMBO_KANA,
  DAKUTEN_KANA,
  KATAKANA_KANA,
} from "../../data/kana";
import { getDojoRank } from "../../engine/badges";
import { computeSetAccuracyPercent } from "../../engine/session";
import { useI18n } from "../../i18n/context";
import { RANK_NAMES_RU } from "../../i18n/translations";
import type { DojoState } from "../../store/storage";
import { MasteryHeatmap } from "../charts/MasteryHeatmap";
import { BadgesPanel } from "./BadgesPanel";

interface StatsOverviewProps {
  state: DojoState;
  fontClass: string;
  onToggleUnlockAll: (enabled: boolean) => void;
  onResetAll: () => void;
}

export function StatsOverview({
  state,
  fontClass,
  onToggleUnlockAll,
  onResetAll,
}: StatsOverviewProps) {
  const { lang, t } = useI18n();
  const [confirmReset, setConfirmReset] = useState(false);
  const rank = getDojoRank(state.xp);
  const rankName = (name: string) =>
    lang === "ru" ? (RANK_NAMES_RU[name] ?? name) : name;

  const basicMastered = BASIC_KANA.filter((e) => {
    const s = state.kanaStats[e.char];
    return s && s.attempts > 0 && s.avgMs < 1000 && (s.attempts - s.mistakes) / s.attempts >= 0.9;
  }).length;

  const basicLifetimeAcc = computeSetAccuracyPercent(
    BASIC_KANA.map((k) => k.char),
    state.kanaStats,
  );
  const dakutenLifetimeAcc = computeSetAccuracyPercent(
    DAKUTEN_KANA.map((k) => k.char),
    state.kanaStats,
  );

  const dakutenUnlocked = state.unlockedSets.dakuten || state.unlockedSets.unlockAllOverride;
  const comboUnlocked = state.unlockedSets.combo || state.unlockedSets.unlockAllOverride;

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {t.dojoRank}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${rank.current.colorClass}`}
            >
              {rankName(rank.current.name)}
            </span>
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-stone-900 dark:text-stone-100">
            {state.xp.toLocaleString()} XP
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width]"
              style={{ width: `${rank.progressPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-stone-500 dark:text-stone-400">
            {rank.next
              ? `${rank.next.minXp - state.xp} ${t.xpToNextPrefix} ${rankName(rank.next.name)}`
              : t.maxRankAchieved}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
            {t.dailyStreak}
          </span>
          <p className="mt-2 flex items-center gap-2 font-mono text-3xl font-bold text-stone-900 dark:text-stone-100">
            <Flame className="h-7 w-7 text-orange-500" />
            {state.streak.current}{" "}
            {state.streak.current === 1 ? t.daySingular : t.dayPlural}
          </p>
          <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
            {t.bestStreakLabel}: <strong className="font-mono">{state.streak.best}</strong> ·{" "}
            {t.totalRunsLabel}: <strong className="font-mono">{state.totalRuns}</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
            {t.basicMasteryTitle}
          </span>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            {basicMastered} / 46
          </p>
          <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
            {state.bestAccuracy.basic !== null ? (
              <>
                {t.bestSprintDaily}:{" "}
                <strong className="font-mono text-stone-700 dark:text-stone-200">
                  {state.bestAccuracy.basic.toFixed(1)}%
                </strong>
                {basicLifetimeAcc !== null && (
                  <> · {t.lifetimeLabel}: <strong className="font-mono">{basicLifetimeAcc.toFixed(1)}%</strong></>
                )}
              </>
            ) : basicLifetimeAcc !== null ? (
              <>
                {t.lifetimeLabel}:{" "}
                <strong className="font-mono text-stone-700 dark:text-stone-200">
                  {basicLifetimeAcc.toFixed(1)}%
                </strong>
              </>
            ) : (
              <>{t.basicMasteryRule}</>
            )}
          </p>
        </div>
      </div>

      {/* Mastery Heatmaps */}
      <MasteryHeatmap
        entries={BASIC_KANA}
        kanaStats={state.kanaStats}
        fontClass={fontClass}
      />

      <MasteryHeatmap
        entries={KATAKANA_KANA}
        kanaStats={state.kanaStats}
        fontClass={fontClass}
      />

      {dakutenUnlocked && (
        <MasteryHeatmap
          entries={DAKUTEN_KANA}
          kanaStats={state.kanaStats}
          fontClass={fontClass}
        />
      )}

      {comboUnlocked && (
        <MasteryHeatmap
          entries={COMBO_KANA}
          kanaStats={state.kanaStats}
          fontClass={fontClass}
        />
      )}

      {/* Badges */}
      <BadgesPanel earnedBadgeIds={state.badges} />

      {/* Unlocks & Local Data Controls */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <h3 className="flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-100">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          {t.unlocksAndDataTitle}
        </h3>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-xs text-stone-600 dark:text-stone-400">
            <p className="flex items-center gap-1.5">
              {dakutenUnlocked ? (
                <Unlock className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-stone-400" />
              )}
              <span>
                {t.setDakuten}:{" "}
                {dakutenUnlocked ? (
                  t.unlockedLabel
                ) : (
                  <>
                    {t.hintUnlockDakuten}
                    {state.bestAccuracy.basic !== null ? (
                      <>
                        {" "}
                        · {t.bestLabel}:{" "}
                        <strong className="font-mono text-stone-800 dark:text-stone-200">
                          {state.bestAccuracy.basic.toFixed(1)}%
                        </strong>
                      </>
                    ) : basicLifetimeAcc !== null ? (
                      <>
                        {" "}
                        · {t.lifetimeBasicLabel}:{" "}
                        <strong className="font-mono text-stone-800 dark:text-stone-200">
                          {basicLifetimeAcc.toFixed(1)}%
                        </strong>
                      </>
                    ) : null}
                  </>
                )}
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              {comboUnlocked ? (
                <Unlock className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-stone-400" />
              )}
              <span>
                {t.setCombo}:{" "}
                {comboUnlocked ? (
                  t.unlockedLabel
                ) : (
                  <>
                    {t.hintUnlockCombo}
                    {state.bestAccuracy.dakuten !== null ? (
                      <>
                        {" "}
                        · {t.bestLabel}:{" "}
                        <strong className="font-mono text-stone-800 dark:text-stone-200">
                          {state.bestAccuracy.dakuten.toFixed(1)}%
                        </strong>
                      </>
                    ) : dakutenLifetimeAcc !== null ? (
                      <>
                        {" "}
                        · {t.lifetimeDakutenLabel}:{" "}
                        <strong className="font-mono text-stone-800 dark:text-stone-200">
                          {dakutenLifetimeAcc.toFixed(1)}%
                        </strong>
                      </>
                    ) : null}
                  </>
                )}
              </span>
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
            <input
              type="checkbox"
              checked={state.unlockedSets.unlockAllOverride}
              onChange={(e) => onToggleUnlockAll(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            {t.unlockAllOverride}
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {t.localDataNote}
          </p>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {t.confirmReset}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.resetLocalData}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
