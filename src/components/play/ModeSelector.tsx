import {
  Brain,
  Calendar,
  Eye,
  Flame,
  Lock,
  Play,
  Timer,
} from "lucide-react";
import type { KanaSet } from "../../data/kana";
import { VISUAL_GROUPS, type VisualGroupId } from "../../data/visualGroups";
import type { GameMode } from "../../engine/session";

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
];

interface ModeSelectorProps {
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  kanaSet: KanaSet;
  onChangeSet: (set: KanaSet) => void;
  selectedGroupIds: VisualGroupId[];
  onToggleGroupId: (id: VisualGroupId) => void;
  unlockedSets: { dakuten: boolean; combo: boolean; unlockAllOverride: boolean };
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
  unlockedSets,
  fontClass,
  customCharsLabel,
  onClearCustomChars,
  onStart,
}: ModeSelectorProps) {
  const dakutenUnlocked = unlockedSets.dakuten || unlockedSets.unlockAllOverride;
  const comboUnlocked = unlockedSets.combo || unlockedSets.unlockAllOverride;

  const canStart =
    Boolean(customCharsLabel) ||
    mode !== "lookalike" ||
    selectedGroupIds.length > 0;

  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      {customCharsLabel && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
          <span>
            Custom drill active: <strong>{customCharsLabel}</strong>
          </span>
          {onClearCustomChars && (
            <button
              type="button"
              onClick={onClearCustomChars}
              className="font-semibold underline underline-offset-2 hover:text-amber-700 dark:hover:text-amber-100"
            >
              Switch back to normal modes
            </button>
          )}
        </div>
      )}

      {/* Mode grid */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id && !customCharsLabel;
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
                  {m.label}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-stone-600 dark:text-stone-400">
                {m.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Set selector (not shown for lookalike since lookalike uses Basic 46 visual families) */}
      {!customCharsLabel && mode !== "lookalike" && (
        <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3.5 dark:border-stone-800">
          <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Character set:
          </span>
          {(
            [
              { id: "basic", label: "Basic 46", unlocked: true },
              {
                id: "dakuten",
                label: "Dakuten 25",
                unlocked: dakutenUnlocked,
                hint: "Clear Basic 46 Sprint ≥90%",
              },
              {
                id: "combo",
                label: "Combos 33",
                unlocked: comboUnlocked,
                hint: "Clear Dakuten ≥90%",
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
      )}

      {/* Visual group multi-select when Lookalike Drill is active */}
      {!customCharsLabel && mode === "lookalike" && (
        <div className="space-y-2 border-t border-stone-100 pt-3.5 dark:border-stone-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Select lookalike groups to drill ({selectedGroupIds.length} selected):
          </p>
          <div className="flex flex-wrap gap-2">
            {VISUAL_GROUPS.map((g) => {
              const selected = selectedGroupIds.includes(g.id);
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
                  <span className="text-[11px] opacity-80">{g.name}</span>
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
          Start Run
        </button>
      </div>
    </div>
  );
}
