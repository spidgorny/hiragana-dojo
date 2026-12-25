import type { KanaEntry } from "../../data/kana";
import { useI18n } from "../../i18n/context";
import type { TranslationDict } from "../../i18n/translations";
import { ConfusableStrip } from "./ConfusableStrip";

export interface SimpleKanaStat {
  attempts: number;
  mistakes: number;
  avgMs: number;
  box: number;
}

interface KanaFlipCardProps {
  entry: KanaEntry;
  flipped: boolean;
  onToggle: () => void;
  fontClass: string;
  stat?: SimpleKanaStat;
}

function getMasteryDot(
  stat: SimpleKanaStat | undefined,
  t: TranslationDict,
): { color: string; label: string } {
  if (!stat || stat.attempts === 0) {
    return { color: "bg-stone-300 dark:bg-stone-700", label: t.masteryNotPracticed };
  }
  const accuracy = (stat.attempts - stat.mistakes) / stat.attempts;
  if (stat.avgMs < 1000 && accuracy >= 0.9) {
    return {
      color: "bg-emerald-500",
      label: `${t.masteryMastered} (${Math.round(stat.avgMs)}ms)`,
    };
  }
  if (stat.avgMs < 1800 && accuracy >= 0.7) {
    return {
      color: "bg-amber-500",
      label: `${t.masteryLearning} (${Math.round(stat.avgMs)}ms)`,
    };
  }
  return {
    color: "bg-rose-500",
    label: `${t.masteryNeedsPractice} (${Math.round(stat.avgMs)}ms)`,
  };
}

export function KanaFlipCard({
  entry,
  flipped,
  onToggle,
  fontClass,
  stat,
}: KanaFlipCardProps) {
  const { t } = useI18n();
  const dot = getMasteryDot(stat, t);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={flipped}
      aria-label={
        flipped
          ? `${entry.char} (${entry.romaji}). ${entry.mnemonic}`
          : `${entry.set === "katakana" ? "Katakana" : "Hiragana"} ${entry.char}. ${t.clickToFlip}.`
      }
      className={`kana-card-transition group relative flex min-h-[156px] w-full flex-col rounded-2xl border p-4 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
        flipped
          ? "border-emerald-400 bg-white dark:border-emerald-600 dark:bg-stone-900"
          : "border-stone-200 bg-white hover:border-emerald-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/90 dark:hover:border-emerald-700"
      }`}
    >
      <span
        className={`absolute right-3 top-3 h-2.5 w-2.5 rounded-full ${dot.color}`}
        title={dot.label}
      />

      {!flipped ? (
        <div className="flex flex-1 flex-col items-center justify-center py-3 text-center">
          <span
            lang="ja"
            className={`${fontClass} text-5xl leading-none font-semibold text-stone-900 select-none sm:text-6xl dark:text-stone-100`}
          >
            {entry.char}
          </span>
          <span className="mt-4 text-[11px] font-medium text-stone-400 group-hover:text-emerald-600 dark:text-stone-500 dark:group-hover:text-emerald-400">
            {t.clickToFlip}
          </span>
        </div>
      ) : (
        <div className="flex w-full flex-1 flex-col">
          <div className="flex items-baseline gap-2.5 pr-4">
            <span
              lang="ja"
              className={`${fontClass} text-3xl leading-none font-semibold text-stone-900 dark:text-stone-100`}
            >
              {entry.char}
            </span>
            <span className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {entry.romaji}
            </span>
            {entry.aliases.length > 0 && (
              <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
                ({entry.aliases.join(" / ")})
              </span>
            )}
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-stone-700 dark:text-stone-300">
            {entry.mnemonic}
          </p>

          {entry.confusables && entry.confusables.length > 0 && (
            <ConfusableStrip
              confusables={entry.confusables}
              fontClass={fontClass}
            />
          )}

          {stat && stat.attempts > 0 && (
            <p className="mt-auto pt-2.5 text-[11px] font-mono text-stone-500 dark:text-stone-400">
              {t.avgLabel} {Math.round(stat.avgMs)}ms ·{" "}
              {Math.round(((stat.attempts - stat.mistakes) / stat.attempts) * 100)}% {t.accLabel}
            </p>
          )}
        </div>
      )}
    </button>
  );
}
