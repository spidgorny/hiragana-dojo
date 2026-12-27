import { useEffect, useState } from "react";
import { Calendar, Medal, Pencil, Trophy, Check } from "lucide-react";
import {
  formatSeconds,
  isWordBasedMode,
  type GameMode,
} from "../../engine/session";
import { getTodayDateKey } from "../../engine/seededRandom";
import { useI18n } from "../../i18n/context";
import type { ScoreEntry, ScoreStore } from "../../store/scoreStore";

const MODE_IDS: readonly GameMode[] = [
  "sprint",
  "daily",
  "blitz",
  "lookalike",
  "mastery",
  "words",
  "sentences",
  "translate",
];

interface LeaderboardViewProps {
  scoreStore: ScoreStore;
  nickname: string;
  onChangeNickname: (nickname: string) => void;
  refreshToken: number;
  activeMode?: GameMode;
  onChangeActiveMode?: (mode: GameMode) => void;
}

export function LeaderboardView({
  scoreStore,
  nickname,
  onChangeNickname,
  refreshToken,
  activeMode: activeModeProp,
  onChangeActiveMode,
}: LeaderboardViewProps) {
  const { t } = useI18n();
  const [internalMode, setInternalMode] = useState<GameMode>("sprint");
  const mode = activeModeProp ?? internalMode;
  const setMode = (next: GameMode) => {
    if (onChangeActiveMode) onChangeActiveMode(next);
    else setInternalMode(next);
  };
  const [onlyToday, setOnlyToday] = useState(false);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(nickname);

  const todayKey = getTodayDateKey();

  const modeLabel = (id: GameMode) => {
    switch (id) {
      case "sprint":
        return t.modeSprint;
      case "daily":
        return t.modeDaily;
      case "blitz":
        return t.modeBlitz;
      case "lookalike":
        return t.modeLookalike;
      case "mastery":
        return t.modeMastery;
      case "words":
        return t.modeWords;
      case "sentences":
        return t.modeSentences;
      case "translate":
        return t.modeTranslate;
    }
  };

  useEffect(() => {
    setNameDraft(nickname);
  }, [nickname]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    scoreStore
      .listScores(mode, {
        dateKey: mode === "daily" && onlyToday ? todayKey : undefined,
        limit: 10,
      })
      .then((rows) => {
        if (active) {
          setScores(rows);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setScores([]);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [scoreStore, mode, onlyToday, todayKey, refreshToken]);

  const commitNickname = () => {
    const cleaned = nameDraft.trim().slice(0, 32);
    if (cleaned) {
      onChangeNickname(cleaned);
    } else {
      setNameDraft(nickname);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-stone-900 dark:text-stone-100">
              <Trophy className="h-5 w-5 text-amber-500" />
              {t.leaderboardTitle}
            </h2>
            <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
              {t.leaderboardDesc}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commitNickname();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={32}
                  autoFocus
                  aria-label={t.playerLabel}
                  className="w-40 rounded-lg border border-emerald-500 bg-stone-50 px-2.5 py-1 text-sm text-stone-900 focus:outline-none dark:bg-stone-800 dark:text-stone-100"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                  aria-label={t.saveNickname}
                >
                  <Check className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setEditingName(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
              >
                <span>
                  {t.playerLabel}: {nickname}
                </span>
                <Pencil className="h-3.5 w-3.5 text-stone-400" />
              </button>
            )}
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
          <div className="flex flex-wrap gap-1.5">
            {MODE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  mode === id
                    ? "bg-emerald-600 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                }`}
              >
                {modeLabel(id)}
              </button>
            ))}
          </div>

          {mode === "daily" && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-300">
              <input
                type="checkbox"
                checked={onlyToday}
                onChange={(e) => setOnlyToday(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-emerald-600"
              />
              <Calendar className="h-3.5 w-3.5" />
              {t.todayOnly} ({todayKey})
            </label>
          )}
        </div>
      </div>

      {/* Rankings Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
        {loading ? (
          <p className="p-8 text-center text-sm text-stone-400">{t.loadingScores}</p>
        ) : scores.length === 0 ? (
          <div className="p-10 text-center">
            <Trophy className="mx-auto mb-2 h-7 w-7 text-stone-300 dark:text-stone-600" />
            <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
              {t.noScoresTitle}
            </p>
            <p className="mt-1 text-xs text-stone-400">{t.noScoresDesc}</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400">
              <tr>
                <th className="px-4 py-3 font-semibold">{t.colRank}</th>
                <th className="px-4 py-3 font-semibold">{t.colPlayer}</th>
                <th className="px-4 py-3 font-semibold">{t.colSet}</th>
                <th className="px-4 py-3 font-semibold">
                  {mode === "blitz" ? t.colHits : t.colFinalTime}
                </th>
                <th className="px-4 py-3 font-semibold">{t.colPace}</th>
                <th className="px-4 py-3 font-semibold">{t.colAccuracy}</th>
                <th className="px-4 py-3 font-semibold">{t.colDate}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {scores.map((score, i) => {
                const rank = i + 1;
                const medalColor =
                  rank === 1
                    ? "text-amber-500"
                    : rank === 2
                      ? "text-stone-400"
                      : rank === 3
                        ? "text-amber-700"
                        : "text-stone-400";
                return (
                  <tr
                    key={score.id}
                    className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-bold">
                      <span className="inline-flex items-center gap-1">
                        {rank <= 3 && <Medal className={`h-4 w-4 ${medalColor}`} />}
                        #{rank}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-stone-900 dark:text-stone-100">
                      {score.nickname}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-stone-500 dark:text-stone-400">
                      {score.set}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {mode === "blitz"
                        ? `${score.correctCount}`
                        : formatSeconds(score.effectiveTimeMs)}
                      {mode !== "blitz" && score.mistakes > 0 && (
                        <span className="ml-1 text-[11px] font-normal text-rose-500">
                          (+{score.mistakes * 3}s)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-700 dark:text-stone-300">
                      {score.kpm.toFixed(1)} {isWordBasedMode(mode) ? "WPM" : "KPM"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-700 dark:text-stone-300">
                      {score.accuracy.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-500 dark:text-stone-400">
                      {score.dateKey}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
