import { useState } from "react";
import { KANA_BY_CHAR, type KanaEntry } from "../../data/kana";
import type { KanaMasteryStat } from "../../engine/deck";
import { useI18n } from "../../i18n/context";
import type { TranslationDict } from "../../i18n/translations";

interface MasteryHeatmapProps {
  entries: readonly KanaEntry[];
  kanaStats: Record<string, KanaMasteryStat>;
  fontClass: string;
}

function tileTone(
  stat: KanaMasteryStat | undefined,
  t: TranslationDict,
): {
  bg: string;
  label: string;
} {
  if (!stat || stat.attempts === 0) {
    return {
      bg: "border-stone-200 bg-stone-100 text-stone-500 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400",
      label: t.masteryUnseen,
    };
  }
  const acc = (stat.attempts - stat.mistakes) / stat.attempts;
  if (stat.avgMs < 1000 && acc >= 0.9) {
    return {
      bg: "border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200",
      label: t.masteryMastered,
    };
  }
  if (stat.avgMs < 1800 && acc >= 0.7) {
    return {
      bg: "border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
      label: t.masteryLearning,
    };
  }
  return {
    bg: "border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-900/45 dark:text-rose-200",
    label: t.masterySlowShort,
  };
}

export function MasteryHeatmap({
  entries,
  kanaStats,
  fontClass,
}: MasteryHeatmapProps) {
  const { t } = useI18n();
  const [selectedChar, setSelectedChar] = useState<string | null>(null);
  const selectedEntry = selectedChar ? KANA_BY_CHAR.get(selectedChar) ?? null : null;
  const selectedStat = selectedChar ? kanaStats[selectedChar] : undefined;

  const masteredCount = entries.filter((e) => {
    const s = kanaStats[e.char];
    if (!s || s.attempts === 0) return false;
    return s.avgMs < 1000 && (s.attempts - s.mistakes) / s.attempts >= 0.9;
  }).length;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-stone-300">
            {t.heatmapTitlePrefix} ({masteredCount} / {entries.length} {t.heatmapMasteredSuffix})
          </h3>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            {t.heatmapSubtitle}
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
            {t.heatmapLegendMastered}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 md:grid-cols-12">
        {entries.map((entry) => {
          const stat = kanaStats[entry.char];
          const tone = tileTone(stat, t);
          const isSelected = selectedChar === entry.char;
          return (
            <button
              key={entry.char}
              type="button"
              onClick={() =>
                setSelectedChar(isSelected ? null : entry.char)
              }
              title={`${entry.char} (${entry.romaji}) — ${tone.label}${stat ? `, ${Math.round(stat.avgMs)}ms` : ""}`}
              className={`flex aspect-square flex-col items-center justify-center rounded-lg border text-center transition ${tone.bg} ${
                isSelected ? "ring-2 ring-emerald-600 ring-offset-1 dark:ring-offset-stone-900" : ""
              }`}
            >
              <span
                lang="ja"
                className={`${fontClass} text-base leading-none font-semibold`}
              >
                {entry.char}
              </span>
            </button>
          );
        })}
      </div>

      {selectedEntry && (
        <div className="mt-3 flex flex-col gap-1.5 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-stone-700 dark:bg-stone-800/70">
          <div className="flex items-start gap-3">
            <span
              lang="ja"
              className={`${fontClass} text-2xl leading-none font-semibold text-stone-900 dark:text-stone-100`}
            >
              {selectedEntry.char}
            </span>
            <div>
              <p className="font-semibold text-stone-900 dark:text-stone-100">
                <span className="font-mono text-emerald-700 dark:text-emerald-400">
                  {selectedEntry.romaji}
                </span>
                {selectedEntry.aliases.length > 0 && (
                  <span className="ml-1 font-mono text-[11px] font-normal text-stone-500">
                    ({selectedEntry.aliases.join(" / ")})
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-stone-600 dark:text-stone-300">
                {selectedEntry.mnemonic}
              </p>
              {selectedEntry.confusables && selectedEntry.confusables.length > 0 && (
                <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                  {t.heatmapLookalike}:{" "}
                  {selectedEntry.confusables
                    .map((c) => `${c.char} (${c.diff})`)
                    .join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 font-mono text-[11px] text-stone-600 sm:text-right dark:text-stone-300">
            {selectedStat && selectedStat.attempts > 0 ? (
              <>
                <div>{t.avgLabel} {Math.round(selectedStat.avgMs)}ms</div>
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
              <div>{t.heatmapNotAttempted}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
