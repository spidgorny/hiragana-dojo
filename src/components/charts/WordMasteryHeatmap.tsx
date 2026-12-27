import { useEffect, useId, useState } from "react";
import { EyeOff } from "lucide-react";
import {
  classifyWordMastery,
  getWordThresholds,
  type PracticeWord,
  type WordMasteryTier,
  type WordPaceProfile,
} from "../../data/words";
import type { KanaMasteryStat } from "../../engine/deck";
import { useI18n } from "../../i18n/context";
import type { TranslationDict } from "../../i18n/translations";

interface WordMasteryHeatmapProps {
  words: readonly PracticeWord[];
  wordStats: Record<string, KanaMasteryStat>;
  paceProfile: WordPaceProfile;
  fontClass: string;
  masked?: boolean;
}

function tierTone(
  tier: WordMasteryTier,
  t: TranslationDict,
): { bg: string; label: string } {
  switch (tier) {
    case "unseen":
      return {
        bg: "border-stone-200 bg-stone-100 text-stone-600 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400",
        label: t.masteryUnseen,
      };
    case "mastered":
      return {
        bg: "border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200",
        label: t.masteryMastered,
      };
    case "learning":
      return {
        bg: "border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
        label: t.masteryLearning,
      };
    case "slow":
      return {
        bg: "border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-900/45 dark:text-rose-200",
        label: t.masterySlowShort,
      };
  }
}

export function WordMasteryHeatmap({
  words,
  wordStats,
  paceProfile,
  fontClass,
  masked = false,
}: WordMasteryHeatmapProps) {
  const { t } = useI18n();
  const [selectedJp, setSelectedJp] = useState<string | null>(null);
  const [hoveredJp, setHoveredJp] = useState<string | null>(null);
  const [dismissedJp, setDismissedJp] = useState<string | null>(null);
  const tooltipIdPrefix = useId();

  useEffect(() => {
    if (!hoveredJp || hoveredJp === dismissedJp) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDismissedJp(hoveredJp);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hoveredJp, dismissedJp]);

  const selectedWord = selectedJp
    ? words.find((w) => w.jp === selectedJp) ?? null
    : null;
  const selectedStat = selectedWord ? wordStats[selectedWord.jp] : undefined;
  const selectedTarget = selectedWord
    ? getWordThresholds(selectedWord.romaji.length, paceProfile)
    : null;

  const masteredCount = words.filter(
    (w) => classifyWordMastery(wordStats[w.jp], w.romaji.length, paceProfile) === "mastered",
  ).length;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-stone-300">
              {t.wordHeatmapTitlePrefix} ({masteredCount} / {words.length}{" "}
              {t.wordHeatmapMasteredDynamic})
            </h3>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
              {t.adaptiveTargetLabel}: ~{(paceProfile.typicalWordMs / 1000).toFixed(1)}s ({paceProfile.msPerChar}ms/ch)
            </span>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            {t.wordHeatmapSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-stone-200 dark:bg-stone-700" />
            {t.heatmapLegendUnseen}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
            {t.heatmapLegendSlow}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
            {t.heatmapLegendLearning}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            {t.wordHeatmapLegendMasteredDynamic}
          </span>
        </div>
      </div>

      {masked ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-xs text-stone-500 dark:border-stone-700 dark:bg-stone-800/40 dark:text-stone-400">
          <EyeOff className="h-4 w-4 shrink-0" />
          <span>{t.wordHeatmapMaskedNote}</span>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {words.map((word) => {
              const stat = wordStats[word.jp];
              const tier = classifyWordMastery(
                stat,
                word.romaji.length,
                paceProfile,
              );
              const tone = tierTone(tier, t);
              const { masteredMs } = getWordThresholds(
                word.romaji.length,
                paceProfile,
              );
              const isSelected = selectedJp === word.jp;
              const showTooltip =
                hoveredJp === word.jp && dismissedJp !== word.jp;
              const tipId = `${tooltipIdPrefix}-${word.id}`;
              return (
                <span
                  key={word.id}
                  className="relative inline-flex"
                  onMouseEnter={() => {
                    setHoveredJp(word.jp);
                    setDismissedJp(null);
                  }}
                  onMouseLeave={() => {
                    setHoveredJp((prev) => (prev === word.jp ? null : prev));
                    setDismissedJp((prev) => (prev === word.jp ? null : prev));
                  }}
                >
                  <button
                    type="button"
                    aria-describedby={showTooltip ? tipId : undefined}
                    onFocus={() => {
                      setHoveredJp(word.jp);
                      setDismissedJp(null);
                    }}
                    onBlur={() => {
                      setHoveredJp((prev) => (prev === word.jp ? null : prev));
                      setDismissedJp((prev) => (prev === word.jp ? null : prev));
                    }}
                    onClick={() => setSelectedJp(isSelected ? null : word.jp)}
                    className={`inline-flex items-center rounded-lg border px-2.5 py-1 transition ${tone.bg} ${
                      isSelected
                        ? "ring-2 ring-emerald-600 ring-offset-1 dark:ring-offset-stone-900"
                        : ""
                    }`}
                  >
                    <span
                      lang="ja"
                      className={`${fontClass} text-sm leading-tight font-semibold`}
                    >
                      {word.jp}
                    </span>
                  </button>

                  {showTooltip && (
                    <span
                      id={tipId}
                      role="tooltip"
                      className="absolute bottom-full left-1/2 z-30 -translate-x-1/2 pb-1.5"
                    >
                      <span className="block w-max max-w-[220px] rounded-xl border border-stone-700/80 bg-stone-900 px-2.5 py-1.5 text-left text-[11px] leading-snug text-stone-100 shadow-lg dark:border-stone-300 dark:bg-stone-100 dark:text-stone-900">
                        <span className="block font-mono font-bold text-emerald-400 dark:text-emerald-700">
                          {word.romaji}
                        </span>
                        <span className="block text-stone-200 dark:text-stone-700">
                          {word.gloss}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10px] text-stone-400 dark:text-stone-500">
                          {stat && stat.attempts > 0
                            ? `${Math.round(stat.avgMs)}ms / ${masteredMs}ms · ${tone.label}`
                            : `${tone.label} · ${t.wordTargetLabel} ${masteredMs}ms`}
                        </span>
                      </span>
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          {selectedWord && selectedTarget && (
            <div className="mt-3 flex flex-col gap-1.5 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-stone-700 dark:bg-stone-800/70">
              <div className="flex items-center gap-3">
                <span
                  lang="ja"
                  className={`${fontClass} text-2xl leading-none font-semibold text-stone-900 dark:text-stone-100`}
                >
                  {selectedWord.jp}
                </span>
                <div>
                  <p className="font-semibold text-stone-900 dark:text-stone-100">
                    <span className="font-mono text-emerald-700 dark:text-emerald-400">
                      {selectedWord.romaji}
                    </span>
                    {selectedWord.aliases && selectedWord.aliases.length > 0 && (
                      <span className="ml-1 font-mono text-[11px] font-normal text-stone-500">
                        ({selectedWord.aliases.join(" / ")})
                      </span>
                    )}
                    <span className="ml-2 rounded-full bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600 dark:bg-stone-700 dark:text-stone-300">
                      L{selectedWord.level}
                    </span>
                  </p>
                  <p className="mt-0.5 text-stone-600 dark:text-stone-300">
                    {selectedWord.gloss}
                  </p>
                </div>
              </div>

              <div className="shrink-0 font-mono text-[11px] text-stone-600 sm:text-right dark:text-stone-300">
                {selectedStat && selectedStat.attempts > 0 ? (
                  <>
                    <div>
                      {t.avgLabel} {Math.round(selectedStat.avgMs)}ms /{" "}
                      {t.wordTargetLabel} {selectedTarget.masteredMs}ms
                    </div>
                    <div>
                      {Math.round(
                        ((selectedStat.attempts - selectedStat.mistakes) /
                          selectedStat.attempts) *
                          100,
                      )}
                      % {t.accLabel} · Box {selectedStat.box}/4
                    </div>
                  </>
                ) : (
                  <div>
                    {t.heatmapNotAttempted} · {t.wordTargetLabel}{" "}
                    {selectedTarget.masteredMs}ms
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
