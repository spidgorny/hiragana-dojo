import {
  ArrowRightLeft,
  Brain,
  Calendar,
  Eye,
  Flame,
  Lock,
  MessageSquareText,
  Play,
  Timer,
  Type,
} from "lucide-react";
import type { KanaSet } from "../../data/kana";
import type { SentenceTrack } from "../../data/sentences";
import type { WordDirection } from "../../data/words";
import { VISUAL_GROUPS, type VisualGroupId } from "../../data/visualGroups";
import {
  formatSeconds,
  isWordBasedMode,
  type GameMode,
} from "../../engine/session";
import { useI18n } from "../../i18n/context";
import { GROUP_NAMES_RU } from "../../i18n/translations";
import type { BestSetAccuracy } from "../../store/storage";
import type { RunSummary } from "./ResultsDialog";

const MODES: Array<{
  id: GameMode;
  label: string;
  desc: string;
  icon: typeof Timer;
}> = [
  {
    id: "sprint",
    label: "46 Sprint",
    desc: "Clear all kana ASAP (+3s per mistake)",
    icon: Timer,
  },
  {
    id: "mastery",
    label: "Mastery",
    desc: "Adaptive Leitner focus on slow/missed kana",
    icon: Brain,
  },
  {
    id: "lookalike",
    label: "Lookalike Drill",
    desc: "Pick confusable visual families to master",
    icon: Eye,
  },
  {
    id: "blitz",
    label: "60s Blitz",
    desc: "Max correct answers in 60 seconds",
    icon: Flame,
  },
  {
    id: "daily",
    label: "Daily Challenge",
    desc: "Today's seeded sequence for fair comparisons",
    icon: Calendar,
  },
  {
    id: "words",
    label: "Single Words",
    desc: "Type single Japanese words before full sentences",
    icon: Type,
  },
  {
    id: "sentences",
    label: "Sentences",
    desc: "Type hiragana & katakana sentences word by word",
    icon: MessageSquareText,
  },
  {
    id: "translate",
    label: "EN → Romaji",
    desc: "Given an English phrase, type its romaji word by word",
    icon: ArrowRightLeft,
  },
];

const SENTENCE_TRACKS: Array<{
  id: SentenceTrack;
  label: string;
  desc: string;
}> = [
  {
    id: "progressive",
    label: "Progressive (L1 → L3)",
    desc: "6 sentences: starts with simple hiragana, adds everyday katakana, then longer phrases.",
  },
  {
    id: 1,
    label: "Level 1 · Hiragana",
    desc: "Short pure hiragana sentences like “he eats sushi” and “we go to school”.",
  },
  {
    id: 2,
    label: "Level 2 · + Katakana",
    desc: "Everyday sentences mixing hiragana with common katakana loanwords.",
  },
  {
    id: 3,
    label: "Level 3 · Longer",
    desc: "Longer hiragana + katakana sentences for reading fluency and vocabulary.",
  },
];

interface ModeSelectorProps {
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  kanaSet: KanaSet;
  onChangeSet: (set: KanaSet) => void;
  selectedGroupIds: VisualGroupId[];
  onToggleGroupId: (id: VisualGroupId) => void;
  sentenceTrack: SentenceTrack;
  onChangeSentenceTrack: (track: SentenceTrack) => void;
  wordDirection: WordDirection;
  onChangeWordDirection: (dir: WordDirection) => void;
  unlockedSets: { dakuten: boolean; combo: boolean; unlockAllOverride: boolean };
  bestAccuracy: BestSetAccuracy;
  currentAccuracy: { basic: number | null; dakuten: number | null };
  lastRunSummary?: RunSummary | null;
  onViewLastResults?: () => void;
  fontClass: string;
  customCharsLabel?: string | null;
  onClearCustomChars?: () => void;
  onStart: () => void;
}

export function ModeSelector({
  mode,
  onChangeMode,
  kanaSet,
  onChangeSet,
  selectedGroupIds,
  onToggleGroupId,
  sentenceTrack,
  onChangeSentenceTrack,
  wordDirection,
  onChangeWordDirection,
  unlockedSets,
  bestAccuracy,
  currentAccuracy,
  lastRunSummary,
  onViewLastResults,
  fontClass,
  customCharsLabel,
  onClearCustomChars,
  onStart,
}: ModeSelectorProps) {
  const { lang, t } = useI18n();
  const dakutenUnlocked = unlockedSets.dakuten || unlockedSets.unlockAllOverride;
  const comboUnlocked = unlockedSets.combo || unlockedSets.unlockAllOverride;

  const modeMeta = (id: GameMode) => {
    switch (id) {
      case "sprint":
        return { label: t.modeSprint, desc: t.modeSprintDesc };
      case "mastery":
        return { label: t.modeMastery, desc: t.modeMasteryDesc };
      case "lookalike":
        return { label: t.modeLookalike, desc: t.modeLookalikeDesc };
      case "blitz":
        return { label: t.modeBlitz, desc: t.modeBlitzDesc };
      case "daily":
        return { label: t.modeDaily, desc: t.modeDailyDesc };
      case "words":
        return { label: t.modeWords, desc: t.modeWordsDesc };
      case "sentences":
        return { label: t.modeSentences, desc: t.modeSentencesDesc };
      case "translate":
        return { label: t.modeTranslate, desc: t.modeTranslateDesc };
    }
  };

  const trackMeta = (id: SentenceTrack) => {
    switch (id) {
      case "progressive":
        return { label: t.trackProgressive, desc: t.trackProgressiveDesc };
      case 1:
        return { label: t.trackL1, desc: t.trackL1Desc };
      case 2:
        return { label: t.trackL2, desc: t.trackL2Desc };
      case 3:
        return { label: t.trackL3, desc: t.trackL3Desc };
    }
  };

  const canStart =
    Boolean(customCharsLabel) ||
    mode !== "lookalike" ||
    selectedGroupIds.length > 0;

  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      {lastRunSummary && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs dark:border-stone-700 dark:bg-stone-800/70">
          <div className="flex flex-wrap items-center gap-2 text-stone-700 dark:text-stone-300">
            <span className="font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {t.lastRun}
            </span>
            <span className="font-medium text-stone-900 dark:text-stone-100">
              {modeMeta(lastRunSummary.mode).label} · {lastRunSummary.kanaSet}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono font-bold ${
                lastRunSummary.accuracy >= 90
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : lastRunSummary.accuracy >= 75
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
              }`}
            >
              {lastRunSummary.accuracy.toFixed(1)}%
            </span>
            <span className="font-mono">
              {lastRunSummary.mode === "blitz"
                ? `${lastRunSummary.correctCount} ${t.hitLabel}`
                : formatSeconds(lastRunSummary.effectiveTimeMs)}
            </span>
            <span className="font-mono text-stone-500 dark:text-stone-400">
              {lastRunSummary.kpm.toFixed(1)}{" "}
              {isWordBasedMode(lastRunSummary.mode) ? "WPM" : "KPM"}
            </span>
          </div>
          {onViewLastResults && (
            <button
              type="button"
              onClick={onViewLastResults}
              className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              {t.viewResults}
            </button>
          )}
        </div>
      )}

      {customCharsLabel && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
          <span>
            {t.customDrillActive} <strong>{customCharsLabel}</strong>
          </span>
          {onClearCustomChars && (
            <button
              type="button"
              onClick={onClearCustomChars}
              className="font-semibold underline underline-offset-2 hover:text-amber-700 dark:hover:text-amber-100"
            >
              {t.switchBackModes}
            </button>
          )}
        </div>
      )}

      {/* Mode grid */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id && !customCharsLabel;
          const info = modeMeta(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                if (onClearCustomChars && customCharsLabel) onClearCustomChars();
                onChangeMode(m.id);
              }}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                active
                  ? "border-emerald-500 bg-emerald-50/80 shadow-xs dark:border-emerald-500 dark:bg-emerald-950/30"
                  : "border-stone-200 bg-stone-50/60 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-800/40 dark:hover:border-stone-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon
                  className={`h-4 w-4 ${
                    active
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-stone-500 dark:text-stone-400"
                  }`}
                />
                <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  {info.label}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-stone-600 dark:text-stone-400">
                {info.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Set selector (not shown for lookalike or word/sentence modes) */}
      {!customCharsLabel && mode !== "lookalike" && !isWordBasedMode(mode) && (
        <div className="space-y-2 border-t border-stone-100 pt-3.5 dark:border-stone-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {t.characterSet}
            </span>
            {(
              [
                { id: "basic", label: t.setBasic, unlocked: true },
                { id: "katakana", label: t.setKatakana, unlocked: true },
                {
                  id: "dakuten",
                  label: t.setDakuten,
                  unlocked: dakutenUnlocked,
                  hint: t.hintUnlockDakuten,
                },
                {
                  id: "combo",
                  label: t.setCombo,
                  unlocked: comboUnlocked,
                  hint: t.hintUnlockCombo,
                },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={!s.unlocked}
                title={s.unlocked ? s.label : s.hint}
                onClick={() => onChangeSet(s.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  kanaSet === s.id && s.unlocked
                    ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                    : s.unlocked
                      ? "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                      : "cursor-not-allowed bg-stone-100 text-stone-400 dark:bg-stone-800/50 dark:text-stone-600"
                }`}
              >
                {!s.unlocked && <Lock className="h-3 w-3" />}
                {s.label}
              </button>
            ))}
          </div>

          {(!dakutenUnlocked || !comboUnlocked) && (() => {
            const label = !dakutenUnlocked ? t.setDakuten : t.setCombo;
            const reqText = !dakutenUnlocked
              ? t.unlockRequirementDakuten
              : t.unlockRequirementCombo;
            const cur = !dakutenUnlocked
              ? currentAccuracy.basic
              : currentAccuracy.dakuten;
            const best = !dakutenUnlocked
              ? bestAccuracy.basic
              : bestAccuracy.dakuten;
            const pillClass =
              cur === null
                ? "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                : cur >= 90
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : cur >= 75
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300";
            const barClass =
              cur !== null && cur >= 90
                ? "bg-emerald-500"
                : cur !== null && cur >= 75
                  ? "bg-amber-500"
                  : "bg-rose-500";
            const barPct = Math.min(100, ((cur ?? 0) / 90) * 100);

            return (
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                <span>
                  {label} {reqText}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${pillClass}`}
                >
                  {t.currentProgressLabel}: {cur !== null ? `${cur.toFixed(1)}%` : "0%"} / 90%
                </span>
                <div
                  aria-hidden="true"
                  className="h-1.5 w-16 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700"
                >
                  <div
                    className={`h-full rounded-full ${barClass}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                {best !== null && (
                  <span className="font-mono text-[11px] text-stone-600 dark:text-stone-300">
                    {t.bestSprintDaily}: {best.toFixed(1)}%
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Track selector when Single Words, Sentences, or EN → Romaji mode is active */}
      {!customCharsLabel && isWordBasedMode(mode) && (
        <div className="space-y-2.5 border-t border-stone-100 pt-3.5 dark:border-stone-800">
          {mode === "words" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                {t.wordDirectionLabel}
              </span>
              {(
                [
                  { id: "jp-to-romaji", label: t.dirJpToRomaji },
                  { id: "en-to-romaji", label: t.dirEnToRomaji },
                ] as const
              ).map((dir) => (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => onChangeWordDirection(dir.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    wordDirection === dir.id
                      ? "bg-emerald-600 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                  }`}
                >
                  {dir.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {t.sentenceLevel}
            </span>
            {SENTENCE_TRACKS.map((tr) => (
              <button
                key={String(tr.id)}
                type="button"
                onClick={() => onChangeSentenceTrack(tr.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  sentenceTrack === tr.id
                    ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                }`}
              >
                {trackMeta(tr.id).label}
              </button>
            ))}
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {mode === "words"
              ? t.wordModeNote
              : `${trackMeta(sentenceTrack).desc} ${
                  mode === "translate" ? t.translateNote : t.sentenceEnglishNote
                }`}
          </p>
        </div>
      )}

      {/* Visual group multi-select when Lookalike Drill is active */}
      {!customCharsLabel && mode === "lookalike" && (
        <div className="space-y-2 border-t border-stone-100 pt-3.5 dark:border-stone-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
            {t.selectGroupsPrompt} ({selectedGroupIds.length} {t.selectedUnit}):
          </p>
          <div className="flex flex-wrap gap-2">
            {VISUAL_GROUPS.map((g) => {
              const selected = selectedGroupIds.includes(g.id);
              const gName = lang === "ru" ? (GROUP_NAMES_RU[g.id] ?? g.name) : g.name;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onToggleGroupId(g.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    selected
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200"
                      : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
                  }`}
                >
                  <span lang="ja" className={`${fontClass} text-sm font-semibold`}>
                    {g.chars.join("")}
                  </span>
                  <span className="text-[11px] opacity-80">{gName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-end border-t border-stone-100 pt-3.5 dark:border-stone-800">
        <button
          type="button"
          disabled={!canStart}
          onClick={onStart}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4 fill-current" />
          {t.startRun}
        </button>
      </div>
    </div>
  );
}
