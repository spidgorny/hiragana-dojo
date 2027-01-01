import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  Flame,
  Languages,
  Play,
  Trophy,
  Type,
} from "lucide-react";
import {
  BASIC_KANA,
  DAKUTEN_KANA,
  KANA_BY_CHAR,
  KATAKANA_KANA,
  getKanaForSet,
  type KanaEntry,
  type KanaSet,
} from "./data/kana";
import {
  KATAKANA_GROUP_BY_ID,
  type KatakanaGroupId,
} from "./data/katakana";
import {
  buildSentenceDeck,
  type PracticeSentence,
  type SentenceTrack,
  type SentenceWord,
} from "./data/sentences";
import {
  PRACTICE_WORDS,
  PRACTICE_WORD_BY_JP,
  buildWordDeck,
  computeWordPaceProfile,
  getWordThresholds,
  type PracticeWord,
  type WordDirection,
} from "./data/words";
import { VISUAL_GROUP_BY_ID, type VisualGroupId } from "./data/visualGroups";
import {
  evaluateNewBadges,
  evaluateSetUnlocks,
  getDojoRank,
} from "./engine/badges";
import {
  buildSessionQueue,
  pickAdaptiveNext,
  requeueEntry,
  updateKanaStat,
} from "./engine/deck";
import {
  formatHashRoute,
  parseHashRoute,
  type HashRoute,
  type TabId,
} from "./engine/hashRoute";
import { createSeededRng, getTodayDateKey } from "./engine/seededRandom";
import {
  formatSentenceForSpeech,
  isSpeechSupported,
  speakJapanese,
  stopSpeech,
  warmUpJapaneseVoices,
} from "./engine/speech";
import {
  BLITZ_DURATION_MS,
  computeAccuracyPercent,
  computeAnswerXp,
  computeEffectiveTimeMs,
  computeKpm,
  computeSetAccuracyPercent,
  computeSlowestKana,
  isSentenceMode,
  isWordBasedMode,
  type AnswerSample,
  type GameMode,
} from "./engine/session";
import { I18nProvider } from "./i18n/context";
import {
  GITHUB_REPO_URL,
  RANK_NAMES_RU,
  TRANSLATIONS,
  detectBrowserLanguage,
  type Language,
} from "./i18n/translations";
import { defaultScoreStore } from "./store/localScoreStore";
import {
  loadDojoState,
  resetDojoState,
  saveDojoState,
  updateDailyStreak,
  type DojoState,
} from "./store/storage";
import { SpeedDock } from "./components/charts/SpeedDock";
import { VisualGroupGrid, type FontStyle } from "./components/learn/VisualGroupGrid";
import { LeaderboardView } from "./components/meta/LeaderboardView";
import { StatsOverview } from "./components/meta/StatsOverview";
import { ModeSelector } from "./components/play/ModeSelector";
import { ResultsDialog, type RunSummary } from "./components/play/ResultsDialog";
import { SentenceArena } from "./components/play/SentenceArena";
import { TranslateArena } from "./components/play/TranslateArena";
import { TypingArena } from "./components/play/TypingArena";
import { WordArena } from "./components/play/WordArena";

function resolvePlaySet(
  requested: KanaSet,
  unlockedSets: DojoState["unlockedSets"],
): KanaSet {
  if (
    requested === "dakuten" &&
    !unlockedSets.dakuten &&
    !unlockedSets.unlockAllOverride
  ) {
    return "basic";
  }
  if (
    requested === "combo" &&
    !unlockedSets.combo &&
    !unlockedSets.unlockAllOverride
  ) {
    return "basic";
  }
  return requested;
}

export function App() {
  const initialRouteRef = useRef<HashRoute | null>(null);
  if (initialRouteRef.current === null) {
    initialRouteRef.current =
      typeof window !== "undefined"
        ? parseHashRoute(window.location.hash)
        : { tab: "learn" };
  }
  const initialRoute = initialRouteRef.current;

  const [state, setState] = useState<DojoState>(() => {
    const loaded = loadDojoState();
    return initialRoute.lang ? { ...loaded, language: initialRoute.lang } : loaded;
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  const [tab, setTab] = useState<TabId>(initialRoute.tab);
  const [learnSet, setLearnSet] = useState<KanaSet>(initialRoute.learnSet ?? "basic");
  const [pendingScrollGroupId, setPendingScrollGroupId] = useState<string | null>(
    initialRoute.learnGroupId ?? null,
  );
  const [leaderboardMode, setLeaderboardMode] = useState<GameMode>(
    initialRoute.leaderboardMode ?? "sprint",
  );

  // Play setup state
  const [mode, setMode] = useState<GameMode>(initialRoute.playMode ?? "sprint");
  const [kanaSet, setKanaSet] = useState<KanaSet>(() =>
    resolvePlaySet(initialRoute.playSet ?? "basic", state.unlockedSets),
  );
  const [selectedGroupIds, setSelectedGroupIds] = useState<VisualGroupId[]>([
    "crossed-loops",
    "right-leg",
  ]);
  const [customChars, setCustomChars] = useState<string[] | null>(null);
  const [customLabel, setCustomLabel] = useState<string | null>(null);
  const [sentenceTrack, setSentenceTrack] = useState<SentenceTrack>(
    initialRoute.sentenceTrack ?? "progressive",
  );
  const [wordDirection, setWordDirection] = useState<WordDirection>(
    initialRoute.wordDirection ?? "jp-to-romaji",
  );

  // Active run state
  const [running, setRunning] = useState(false);
  const [queue, setQueue] = useState<KanaEntry[]>([]);
  const [activeEntry, setActiveEntry] = useState<KanaEntry | null>(null);
  const [wordDeck, setWordDeck] = useState<PracticeWord[]>([]);
  const [sentenceDeck, setSentenceDeck] = useState<PracticeSentence[]>([]);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [samples, setSamples] = useState<AnswerSample[]>([]);
  const [ghostSplits, setGhostSplits] = useState<number[] | undefined>(undefined);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [lastRunSummary, setLastRunSummary] = useState<RunSummary | null>(null);
  const [leaderboardToken, setLeaderboardToken] = useState(0);

  const runStartRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const finishingRef = useRef(false);
  const samplesRef = useRef<AnswerSample[]>([]);
  const mistakesRef = useRef(0);
  const runXpRef = useRef(0);
  const comboRef = useRef(0);
  const wordDeckRef = useRef<PracticeWord[]>([]);
  const sentenceDeckRef = useRef<PracticeSentence[]>([]);
  const sentenceIndexRef = useRef(0);
  const wordIndexRef = useRef(0);

  const learnSetRef = useRef(learnSet);
  learnSetRef.current = learnSet;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const kanaSetRef = useRef(kanaSet);
  kanaSetRef.current = kanaSet;
  const sentenceTrackRef = useRef(sentenceTrack);
  sentenceTrackRef.current = sentenceTrack;
  const wordDirectionRef = useRef(wordDirection);
  wordDirectionRef.current = wordDirection;
  const leaderboardModeRef = useRef(leaderboardMode);
  leaderboardModeRef.current = leaderboardMode;
  const runningRef = useRef(running);
  runningRef.current = running;

  const syncUrlHash = useCallback(
    (route: HashRoute, historyMode: "push" | "replace") => {
      if (typeof window === "undefined") return;
      const nextHash = formatHashRoute(route);
      if (window.location.hash === nextHash) return;
      if (historyMode === "push") {
        window.history.pushState(null, "", nextHash);
      } else {
        window.history.replaceState(null, "", nextHash);
      }
    },
    [],
  );

  const navigateTab = useCallback(
    (
      next: TabId,
      overrides?: {
        learnSet?: KanaSet;
        learnGroupId?: string;
        playMode?: GameMode;
        playSet?: KanaSet;
        sentenceTrack?: SentenceTrack;
        wordDirection?: WordDirection;
        leaderboardMode?: GameMode;
      },
    ) => {
      setTab(next);
      syncUrlHash(
        {
          tab: next,
          learnSet: overrides?.learnSet ?? learnSetRef.current,
          learnGroupId: overrides?.learnGroupId,
          playMode: overrides?.playMode ?? modeRef.current,
          playSet: overrides?.playSet ?? kanaSetRef.current,
          sentenceTrack: overrides?.sentenceTrack ?? sentenceTrackRef.current,
          wordDirection: overrides?.wordDirection ?? wordDirectionRef.current,
          leaderboardMode: overrides?.leaderboardMode ?? leaderboardModeRef.current,
        },
        "push",
      );
    },
    [syncUrlHash],
  );

  // Scroll to a deep-linked visual group after switching to the Learn tab
  useEffect(() => {
    if (tab !== "learn" || !pendingScrollGroupId) return;
    const targetId = pendingScrollGroupId;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setPendingScrollGroupId(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [tab, learnSet, pendingScrollGroupId]);

  // Persist DojoState to localStorage
  useEffect(() => {
    saveDojoState(state);
  }, [state]);

  const speechSupported = useMemo(() => isSpeechSupported(), []);

  useEffect(() => {
    const cleanupVoices = warmUpJapaneseVoices();
    return () => {
      cleanupVoices();
      stopSpeech();
    };
  }, []);

  const handleToggleSpeech = useCallback(() => {
    setState((prev) => {
      const next = !prev.speechEnabled;
      if (!next) {
        stopSpeech();
      }
      return { ...prev, speechEnabled: next };
    });
  }, []);

  const handleReplaySentence = useCallback((sentence: PracticeSentence) => {
    speakJapanese(formatSentenceForSpeech(sentence));
  }, []);

  // Backfill best Sprint/Daily accuracy from previously saved scores on mount
  useEffect(() => {
    let active = true;
    Promise.all([
      defaultScoreStore.listScores("sprint", { limit: 10 }),
      defaultScoreStore.listScores("daily", { limit: 10 }),
    ])
      .then(([sprintScores, dailyScores]) => {
        if (!active) return;
        const maxBySet: Record<KanaSet, number | null> = {
          basic: null,
          dakuten: null,
          combo: null,
          katakana: null,
        };
        for (const s of [...sprintScores, ...dailyScores]) {
          const prev = maxBySet[s.set];
          if (prev === null || s.accuracy > prev) {
            maxBySet[s.set] = s.accuracy;
          }
        }
        setState((prev) => {
          const nextBasic =
            maxBySet.basic !== null &&
            (prev.bestAccuracy.basic === null || maxBySet.basic > prev.bestAccuracy.basic)
              ? maxBySet.basic
              : prev.bestAccuracy.basic;
          const nextDakuten =
            maxBySet.dakuten !== null &&
            (prev.bestAccuracy.dakuten === null || maxBySet.dakuten > prev.bestAccuracy.dakuten)
              ? maxBySet.dakuten
              : prev.bestAccuracy.dakuten;
          const nextCombo =
            maxBySet.combo !== null &&
            (prev.bestAccuracy.combo === null || maxBySet.combo > prev.bestAccuracy.combo)
              ? maxBySet.combo
              : prev.bestAccuracy.combo;
          const nextKatakana =
            maxBySet.katakana !== null &&
            (prev.bestAccuracy.katakana === null || maxBySet.katakana > prev.bestAccuracy.katakana)
              ? maxBySet.katakana
              : prev.bestAccuracy.katakana;
          if (
            nextBasic === prev.bestAccuracy.basic &&
            nextDakuten === prev.bestAccuracy.dakuten &&
            nextCombo === prev.bestAccuracy.combo &&
            nextKatakana === prev.bestAccuracy.katakana
          ) {
            return prev;
          }
          return {
            ...prev,
            bestAccuracy: {
              basic: nextBasic,
              dakuten: nextDakuten,
              combo: nextCombo,
              katakana: nextKatakana,
            },
          };
        });
      })
      .catch(() => {
        // ignore storage read errors
      });
    return () => {
      active = false;
    };
  }, []);

  const fontClass =
    state.fontStyle === "handwriting"
      ? "font-kana-handwriting"
      : "font-kana-print";

  const activePool = useMemo<readonly KanaEntry[]>(() => {
    if (customChars && customChars.length > 0) {
      return customChars
        .map((c) => KANA_BY_CHAR.get(c))
        .filter((e): e is KanaEntry => Boolean(e));
    }
    if (mode === "lookalike") {
      const chars = new Set<string>();
      for (const gid of selectedGroupIds) {
        const g = VISUAL_GROUP_BY_ID[gid];
        if (g) g.chars.forEach((c) => chars.add(c));
      }
      return Array.from(chars)
        .map((c) => KANA_BY_CHAR.get(c))
        .filter((e): e is KanaEntry => Boolean(e));
    }
    return getKanaForSet(kanaSet);
  }, [customChars, mode, selectedGroupIds, kanaSet]);

  const targetCount = mode === "mastery" ? 20 : activePool.length;

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finishRun = useCallback(
    async (finalElapsedMs: number) => {
      if (finishingRef.current) return;
      finishingRef.current = true;
      stopTimer();
      setRunning(false);
      setActiveEntry(null);

      const finalSamples = samplesRef.current;
      const finalMistakes = mistakesRef.current;
      const finalXpEarned = runXpRef.current;
      const correctCount = finalSamples.length;
      const effectiveTimeMs = computeEffectiveTimeMs(finalElapsedMs, finalMistakes);
      const accuracy = computeAccuracyPercent(correctCount, finalMistakes);
      const kpm = computeKpm(correctCount, finalElapsedMs);
      const todayKey = getTodayDateKey();
      const prev = stateRef.current;

      const updatedStreak =
        correctCount > 0 ? updateDailyStreak(prev.streak, todayKey) : prev.streak;

      const unlockCheck = evaluateSetUnlocks(
        mode,
        kanaSet,
        accuracy,
        prev.unlockedSets,
      );

      const newBadges = evaluateNewBadges({
        mode,
        kanaSet,
        effectiveTimeMs,
        mistakes: finalMistakes,
        correctCount,
        streakCurrent: updatedStreak.current,
        kanaStats: prev.kanaStats,
        unlockedSets: unlockCheck.next,
        existingBadgeIds: prev.badges,
      });

      const isQualifying =
        (mode === "sprint" || mode === "daily") && !customChars && correctCount > 0;
      const nextBestAccuracy = isQualifying
        ? {
            ...prev.bestAccuracy,
            [kanaSet]:
              prev.bestAccuracy[kanaSet] === null
                ? accuracy
                : Math.max(prev.bestAccuracy[kanaSet], accuracy),
          }
        : prev.bestAccuracy;

      const nextState: DojoState = {
        ...prev,
        xp: prev.xp + finalXpEarned,
        totalRuns: prev.totalRuns + (correctCount > 0 ? 1 : 0),
        streak: updatedStreak,
        unlockedSets: unlockCheck.next,
        bestAccuracy: nextBestAccuracy,
        badges: [...prev.badges, ...newBadges.map((b) => b.id)],
      };
      setState(nextState);

      let isNewPb = false;
      let previousBestMs: number | undefined;

      // Record scores for standard non-custom runs with at least 1 answer
      if (correctCount > 0 && !customChars) {
        const scoreRes = await defaultScoreStore.submitScore({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          nickname: prev.nickname,
          mode,
          set: mode === "lookalike" ? "basic" : kanaSet,
          dateKey: todayKey,
          createdAt: Date.now(),
          elapsedMs: Math.round(finalElapsedMs),
          mistakes: finalMistakes,
          effectiveTimeMs,
          correctCount,
          accuracy,
          kpm,
          ghostSplits:
            mode === "sprint" || mode === "daily"
              ? finalSamples.map((s) => s.elapsedAtFinishMs)
              : undefined,
        });
        isNewPb = scoreRes.isNewPersonalBest;
        previousBestMs = scoreRes.previousBest?.effectiveTimeMs;
        setLeaderboardToken((t) => t + 1);
      }

      const unlockedSet: "dakuten" | "combo" | null =
        !prev.unlockedSets.dakuten && unlockCheck.next.dakuten
          ? "dakuten"
          : !prev.unlockedSets.combo && unlockCheck.next.combo
            ? "combo"
            : null;

      const runSummary: RunSummary = {
        mode,
        kanaSet: mode === "lookalike" ? "basic" : kanaSet,
        isCustom: Boolean(customChars),
        elapsedMs: finalElapsedMs,
        mistakes: finalMistakes,
        effectiveTimeMs,
        correctCount,
        accuracy,
        kpm,
        xpEarned: finalXpEarned,
        isNewPb,
        previousBestMs,
        slowest: computeSlowestKana(finalSamples, 5),
        newBadges,
        unlockedSetMessage: unlockCheck.message,
        unlockedSet,
      };
      setSummary(runSummary);
      setLastRunSummary(runSummary);
    },
    [stopTimer, mode, kanaSet, customChars],
  );

  // Tick timer while running (also ends Blitz cleanly at 60s)
  useEffect(() => {
    if (!running) {
      stopTimer();
      return;
    }

    timerRef.current = window.setInterval(() => {
      const nowElapsed = Date.now() - runStartRef.current;
      setElapsedMs(nowElapsed);
      if (mode === "blitz" && nowElapsed >= BLITZ_DURATION_MS) {
        void finishRun(BLITZ_DURATION_MS);
      }
    }, 50);

    return stopTimer;
  }, [running, mode, stopTimer, finishRun]);

  const startRun = useCallback(
    async (opts?: {
      overrideMode?: GameMode;
      overridePool?: readonly KanaEntry[];
      overrideSentenceTrack?: SentenceTrack;
    }) => {
      const runMode = opts?.overrideMode ?? mode;

      stopSpeech();
      finishingRef.current = false;
      samplesRef.current = [];
      mistakesRef.current = 0;
      runXpRef.current = 0;
      comboRef.current = 0;

      setSummary(null);
      setSamples([]);
      setMistakes(0);
      setCombo(0);
      setElapsedMs(0);

      if (runMode === "words") {
        const track = opts?.overrideSentenceTrack ?? sentenceTrack;
        const builtDeck = buildWordDeck(track);
        wordDeckRef.current = builtDeck;
        sentenceDeckRef.current = [];
        sentenceIndexRef.current = 0;
        wordIndexRef.current = 0;
        setWordDeck(builtDeck);
        setSentenceDeck([]);
        setSentenceIndex(0);
        setWordIndex(0);
        setQueue([]);
        setActiveEntry(null);
        setGhostSplits(undefined);
        runStartRef.current = Date.now();
        setRunning(true);
        return;
      }

      if (isSentenceMode(runMode)) {
        const track = opts?.overrideSentenceTrack ?? sentenceTrack;
        const builtDeck = buildSentenceDeck(track);
        wordDeckRef.current = [];
        sentenceDeckRef.current = builtDeck;
        sentenceIndexRef.current = 0;
        wordIndexRef.current = 0;
        setWordDeck([]);
        setSentenceDeck(builtDeck);
        setSentenceIndex(0);
        setWordIndex(0);
        setQueue([]);
        setActiveEntry(null);
        setGhostSplits(undefined);
        runStartRef.current = Date.now();
        setRunning(true);
        return;
      }

      const pool = opts?.overridePool ?? activePool;
      if (pool.length === 0) return;

      wordDeckRef.current = [];
      sentenceDeckRef.current = [];
      sentenceIndexRef.current = 0;
      wordIndexRef.current = 0;
      setWordDeck([]);
      setSentenceDeck([]);
      setSentenceIndex(0);
      setWordIndex(0);

      // Load PB ghost splits for Sprint / Daily
      if ((runMode === "sprint" || runMode === "daily") && !customChars) {
        const pb = await defaultScoreStore.getPersonalBest(
          runMode,
          runMode === "daily" ? { dateKey: getTodayDateKey() } : undefined,
        );
        setGhostSplits(pb?.ghostSplits);
      } else {
        setGhostSplits(undefined);
      }

      const rng =
        runMode === "daily"
          ? createSeededRng(`hiragana-dojo:${getTodayDateKey()}:${kanaSet}`)
          : Math.random;

      if (runMode === "mastery" || runMode === "blitz") {
        setQueue([]);
        setActiveEntry(pickAdaptiveNext(pool, stateRef.current.kanaStats, undefined, rng));
      } else {
        const built = buildSessionQueue(runMode, pool, rng);
        setActiveEntry(built[0] ?? null);
        setQueue(built.slice(1));
      }

      runStartRef.current = Date.now();
      setRunning(true);
    },
    [mode, activePool, customChars, kanaSet, sentenceTrack],
  );

  const handleAnswerResult = useCallback(
    (entry: KanaEntry, ms: number, hadMistake: boolean) => {
      // Mistake pulse before card advances (ms === 0 sentinel from TypingArena)
      if (hadMistake && ms === 0) {
        mistakesRef.current += 1;
        comboRef.current = 0;
        setMistakes(mistakesRef.current);
        setCombo(0);
        setState((prev) => ({
          ...prev,
          kanaStats: {
            ...prev.kanaStats,
            [entry.char]: updateKanaStat(prev.kanaStats[entry.char], 2500, true),
          },
        }));
        return;
      }

      const nowElapsed = Date.now() - runStartRef.current;
      const sample: AnswerSample = {
        char: entry.char,
        romaji: entry.romaji,
        ms,
        hadMistake,
        elapsedAtFinishMs: nowElapsed,
      };
      samplesRef.current = [...samplesRef.current, sample];
      setSamples(samplesRef.current);

      if (!hadMistake) {
        comboRef.current += 1;
        setCombo(comboRef.current);
        const xpGain = computeAnswerXp(ms, comboRef.current, false);
        runXpRef.current += xpGain;
      }

      setState((prev) => ({
        ...prev,
        kanaStats: {
          ...prev.kanaStats,
          [entry.char]: updateKanaStat(prev.kanaStats[entry.char], ms, hadMistake),
        },
      }));

      // Advance to next card
      if (mode === "blitz") {
        if (nowElapsed >= BLITZ_DURATION_MS) {
          void finishRun(BLITZ_DURATION_MS);
          return;
        }
        setActiveEntry(
          pickAdaptiveNext(activePool, stateRef.current.kanaStats, entry.char),
        );
        return;
      }

      if (mode === "mastery") {
        if (samplesRef.current.length >= targetCount) {
          void finishRun(nowElapsed);
          return;
        }
        setActiveEntry(
          pickAdaptiveNext(activePool, stateRef.current.kanaStats, entry.char),
        );
        return;
      }

      // Queue-based modes (sprint, daily, lookalike)
      let nextQueue = queue;
      if (hadMistake) {
        nextQueue = requeueEntry(queue, entry, 3);
      }

      if (nextQueue.length === 0) {
        void finishRun(nowElapsed);
        return;
      }

      setActiveEntry(nextQueue[0]);
      setQueue(nextQueue.slice(1));
    },
    [mode, activePool, targetCount, queue, finishRun],
  );

  const wordPaceProfile = useMemo(
    () => computeWordPaceProfile(state.wordStats),
    [state.wordStats],
  );
  const wordPaceProfileRef = useRef(wordPaceProfile);
  wordPaceProfileRef.current = wordPaceProfile;

  const handleWordResult = useCallback(
    (word: SentenceWord, ms: number, hadMistake: boolean) => {
      const { masteredMs } = getWordThresholds(
        word.romaji.length,
        wordPaceProfileRef.current,
      );
      if (hadMistake && ms === 0) {
        mistakesRef.current += 1;
        comboRef.current = 0;
        setMistakes(mistakesRef.current);
        setCombo(0);
        setState((prev) => ({
          ...prev,
          wordStats: {
            ...prev.wordStats,
            [word.jp]: updateKanaStat(
              prev.wordStats[word.jp],
              Math.round(masteredMs * 1.4),
              true,
              Date.now(),
              masteredMs,
            ),
          },
        }));
        return;
      }

      const nowElapsed = Date.now() - runStartRef.current;
      const sample: AnswerSample = {
        char: word.jp,
        romaji: word.romaji,
        gloss: word.gloss,
        ms,
        hadMistake,
        elapsedAtFinishMs: nowElapsed,
      };
      samplesRef.current = [...samplesRef.current, sample];
      setSamples(samplesRef.current);

      if (!hadMistake) {
        comboRef.current += 1;
        setCombo(comboRef.current);
        runXpRef.current += computeAnswerXp(ms, comboRef.current, false);
      }

      setState((prev) => ({
        ...prev,
        wordStats: {
          ...prev.wordStats,
          [word.jp]: updateKanaStat(
            prev.wordStats[word.jp],
            ms,
            hadMistake,
            Date.now(),
            masteredMs,
          ),
        },
      }));

      const deck = sentenceDeckRef.current;
      const sIdx = sentenceIndexRef.current;
      const wIdx = wordIndexRef.current;
      const currentSentence = deck[sIdx];

      if (!currentSentence) {
        void finishRun(nowElapsed);
        return;
      }

      if (wIdx + 1 < currentSentence.words.length) {
        wordIndexRef.current = wIdx + 1;
        setWordIndex(wIdx + 1);
        return;
      }

      if (stateRef.current.speechEnabled) {
        speakJapanese(formatSentenceForSpeech(currentSentence));
      }

      if (sIdx + 1 < deck.length) {
        sentenceIndexRef.current = sIdx + 1;
        wordIndexRef.current = 0;
        setSentenceIndex(sIdx + 1);
        setWordIndex(0);
        return;
      }

      void finishRun(nowElapsed);
    },
    [finishRun],
  );

  const handleSingleWordResult = useCallback(
    (word: PracticeWord, ms: number, hadMistake: boolean) => {
      const { masteredMs } = getWordThresholds(
        word.romaji.length,
        wordPaceProfileRef.current,
      );
      if (hadMistake && ms === 0) {
        mistakesRef.current += 1;
        comboRef.current = 0;
        setMistakes(mistakesRef.current);
        setCombo(0);
        setState((prev) => ({
          ...prev,
          wordStats: {
            ...prev.wordStats,
            [word.jp]: updateKanaStat(
              prev.wordStats[word.jp],
              Math.round(masteredMs * 1.4),
              true,
              Date.now(),
              masteredMs,
            ),
          },
        }));
        return;
      }

      const nowElapsed = Date.now() - runStartRef.current;
      const sample: AnswerSample = {
        char: word.jp,
        romaji: word.romaji,
        gloss: word.gloss,
        ms,
        hadMistake,
        elapsedAtFinishMs: nowElapsed,
      };
      samplesRef.current = [...samplesRef.current, sample];
      setSamples(samplesRef.current);

      if (!hadMistake) {
        comboRef.current += 1;
        setCombo(comboRef.current);
        runXpRef.current += computeAnswerXp(ms, comboRef.current, false);
      }

      setState((prev) => ({
        ...prev,
        wordStats: {
          ...prev.wordStats,
          [word.jp]: updateKanaStat(
            prev.wordStats[word.jp],
            ms,
            hadMistake,
            Date.now(),
            masteredMs,
          ),
        },
      }));

      const deck = wordDeckRef.current;
      const wIdx = wordIndexRef.current;

      if (wIdx + 1 < deck.length) {
        wordIndexRef.current = wIdx + 1;
        setWordIndex(wIdx + 1);
        return;
      }

      void finishRun(nowElapsed);
    },
    [finishRun],
  );

  const handleStop = useCallback(() => {
    stopTimer();
    stopSpeech();
    setRunning(false);
    setActiveEntry(null);
    wordDeckRef.current = [];
    sentenceDeckRef.current = [];
    sentenceIndexRef.current = 0;
    wordIndexRef.current = 0;
    setWordDeck([]);
    setSentenceDeck([]);
    setSentenceIndex(0);
    setWordIndex(0);
  }, [stopTimer]);

  // React to browser hash edits and back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const route = parseHashRoute(window.location.hash);
      setTab(route.tab);

      if (route.learnSet) {
        setLearnSet(route.learnSet);
      }
      if (route.learnGroupId) {
        setPendingScrollGroupId(route.learnGroupId);
      }

      const nextPlayMode = route.playMode;
      const nextPlaySet = route.playSet
        ? resolvePlaySet(route.playSet, stateRef.current.unlockedSets)
        : undefined;
      const nextSentenceTrack = route.sentenceTrack;
      const nextWordDirection = route.wordDirection;

      if (nextPlayMode) {
        setMode(nextPlayMode);
      }
      if (nextPlaySet) {
        setKanaSet(nextPlaySet);
      }
      if (nextSentenceTrack !== undefined) {
        setSentenceTrack(nextSentenceTrack);
      }
      if (nextWordDirection) {
        setWordDirection(nextWordDirection);
      }
      if (route.leaderboardMode) {
        setLeaderboardMode(route.leaderboardMode);
      }
      if (route.lang) {
        setState((prev) =>
          prev.language === route.lang ? prev : { ...prev, language: route.lang },
        );
      }

      const playModeChanged =
        nextPlayMode !== undefined && nextPlayMode !== modeRef.current;
      const playSetChanged =
        nextPlaySet !== undefined && nextPlaySet !== kanaSetRef.current;
      const sentenceTrackChanged =
        nextSentenceTrack !== undefined &&
        nextSentenceTrack !== sentenceTrackRef.current;
      const wordDirectionChanged =
        nextWordDirection !== undefined &&
        nextWordDirection !== wordDirectionRef.current;

      if (playModeChanged || playSetChanged) {
        setCustomChars(null);
        setCustomLabel(null);
      }

      if (
        runningRef.current &&
        (route.tab !== "play" ||
          playModeChanged ||
          playSetChanged ||
          sentenceTrackChanged ||
          wordDirectionChanged)
      ) {
        handleStop();
        setSummary(null);
      }
    };

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onHashChange);
    };
  }, [handleStop]);

  const handleChangeFont = (style: FontStyle) => {
    setState((prev) => ({ ...prev, fontStyle: style }));
  };

  const handleDrillGroup = (groupId: VisualGroupId) => {
    const group = VISUAL_GROUP_BY_ID[groupId];
    setCustomChars(null);
    setCustomLabel(null);
    setMode("lookalike");
    setSelectedGroupIds([groupId]);
    navigateTab("play", { playMode: "lookalike" });
    const pool = group.chars
      .map((c) => KANA_BY_CHAR.get(c))
      .filter((e): e is KanaEntry => Boolean(e));
    void startRun({ overrideMode: "lookalike", overridePool: pool });
  };

  const handleDrillKatakanaGroup = (groupId: KatakanaGroupId) => {
    const group = KATAKANA_GROUP_BY_ID[groupId];
    const chars = [...group.chars];
    setSummary(null);
    setCustomChars(chars);
    setCustomLabel(`Katakana: ${group.name}`);
    setMode("lookalike");
    navigateTab("play", { playMode: "lookalike" });
    const pool = chars
      .map((c) => KANA_BY_CHAR.get(c))
      .filter((e): e is KanaEntry => Boolean(e));
    void startRun({ overrideMode: "lookalike", overridePool: pool });
  };

  const handleDrillSet = (set: KanaSet) => {
    setCustomChars(null);
    setCustomLabel(null);
    setMode("sprint");
    setKanaSet(set);
    navigateTab("play", { playMode: "sprint", playSet: set });
    void startRun({ overrideMode: "sprint", overridePool: getKanaForSet(set) });
  };

  const handleDrillSlowest = (chars: string[]) => {
    const pool = chars
      .map((c) => KANA_BY_CHAR.get(c))
      .filter((e): e is KanaEntry => Boolean(e));
    setSummary(null);
    setCustomChars(chars);
    setCustomLabel(`Slowest ${chars.length}: ${chars.join(" ")}`);
    setMode("lookalike");
    navigateTab("play", { playMode: "lookalike" });
    void startRun({ overrideMode: "lookalike", overridePool: pool });
  };

  const handleTrySentences = () => {
    setSummary(null);
    setCustomChars(null);
    setCustomLabel(null);
    setMode("sentences");
    setSentenceTrack("progressive");
    navigateTab("play", {
      playMode: "sentences",
      sentenceTrack: "progressive",
    });
    void startRun({
      overrideMode: "sentences",
      overrideSentenceTrack: "progressive",
    });
  };

  const handleToggleGroup = (id: VisualGroupId) => {
    setSelectedGroupIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleResetAll = async () => {
    await defaultScoreStore.clearScores?.();
    const fresh = resetDojoState();
    setState(fresh);
    setSummary(null);
    setLastRunSummary(null);
    setLeaderboardToken((t) => t + 1);
  };

  const rank = getDojoRank(state.xp);
  const activeLang: Language = state.language ?? detectBrowserLanguage();
  const t = TRANSLATIONS[activeLang];
  const displayRankName =
    activeLang === "ru"
      ? (RANK_NAMES_RU[rank.current.name] ?? rank.current.name)
      : rank.current.name;
  const completedCount =
    mode === "sprint" || mode === "daily" || mode === "lookalike"
      ? samples.filter((s) => !s.hadMistake).length
      : samples.length;
  const liveAccuracy =
    samples.length + mistakes > 0
      ? computeAccuracyPercent(samples.length, mistakes)
      : null;

  const currentSetAccuracy = useMemo(
    () => ({
      basic: computeSetAccuracyPercent(
        BASIC_KANA.map((k) => k.char),
        state.kanaStats,
      ),
      dakuten: computeSetAccuracyPercent(
        DAKUTEN_KANA.map((k) => k.char),
        state.kanaStats,
      ),
    }),
    [state.kanaStats],
  );

  const wordHeatmapWords = useMemo<readonly PracticeWord[]>(() => {
    if (running && mode === "words" && wordDeck.length > 0) {
      return wordDeck;
    }
    if (running && isSentenceMode(mode) && sentenceDeck.length > 0) {
      const seen = new Set<string>();
      const list: PracticeWord[] = [];
      for (const s of sentenceDeck) {
        for (const w of s.words) {
          if (seen.has(w.jp)) continue;
          const match = PRACTICE_WORD_BY_JP.get(w.jp);
          if (match) {
            seen.add(w.jp);
            list.push(match);
          }
        }
      }
      return list.length > 0 ? list : PRACTICE_WORDS;
    }
    if (sentenceTrack !== "progressive") {
      return PRACTICE_WORDS.filter((w) => w.level === sentenceTrack);
    }
    return PRACTICE_WORDS;
  }, [running, mode, wordDeck, sentenceDeck, sentenceTrack]);

  const maskWordHeatmap =
    running &&
    (mode === "translate" ||
      (mode === "words" && wordDirection === "en-to-romaji"));

  return (
    <I18nProvider
      language={activeLang}
      onChangeLanguage={(nextLang) =>
        setState((prev) => ({ ...prev, language: nextLang }))
      }
    >
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-900/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => navigateTab("learn")}
            className="flex items-center gap-2.5 text-left"
          >
            <span
              lang="ja"
              className={`${fontClass} flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white shadow-sm`}
            >
              あ
            </span>
            <div>
              <h1 className="text-base font-bold leading-none">Hiragana Dojo</h1>
              <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                {t.subtitle}
              </p>
            </div>
          </button>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1 dark:border-stone-700 dark:bg-stone-800"
          >
            {(
              [
                { id: "learn", label: t.navLearn, icon: BookOpen },
                { id: "play", label: t.navPlay, icon: Play },
                { id: "stats", label: t.navStats, icon: BarChart3 },
                { id: "leaderboard", label: t.navBoard, icon: Trophy },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-white text-emerald-700 shadow-xs dark:bg-stone-900 dark:text-emerald-400"
                      : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Status pills */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  language: activeLang === "ru" ? "en" : "ru",
                }))
              }
              title={t.langToggleTitle}
              aria-label={t.langToggleTitle}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-bold uppercase text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <Languages className="h-3 w-3" />
              {activeLang}
            </button>
            <button
              type="button"
              onClick={() =>
                handleChangeFont(
                  state.fontStyle === "print" ? "handwriting" : "print",
                )
              }
              title={t.fontToggleTitle}
              className="hidden items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 sm:inline-flex dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              <Type className="h-3 w-3" />
              {state.fontStyle === "print" ? t.fontPrint : t.fontHandShort}
            </button>
            <span
              className={`hidden rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline-flex ${rank.current.colorClass}`}
            >
              {displayRankName} · {state.xp} XP
            </span>
            <span className="hidden items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-800 sm:inline-flex dark:bg-orange-950/60 dark:text-orange-300">
              <Flame className="h-3 w-3" />
              {state.streak.current}
              {t.streakUnit}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {tab === "learn" && (
          <VisualGroupGrid
            fontStyle={state.fontStyle}
            onChangeFontStyle={handleChangeFont}
            kanaStats={state.kanaStats}
            unlockedSets={state.unlockedSets}
            bestAccuracy={state.bestAccuracy}
            currentAccuracy={currentSetAccuracy}
            activeSet={learnSet}
            onChangeActiveSet={(next) => {
              setLearnSet(next);
              syncUrlHash({ tab: "learn", learnSet: next }, "replace");
            }}
            onDrillGroup={handleDrillGroup}
            onDrillKatakanaGroup={handleDrillKatakanaGroup}
            onDrillSet={handleDrillSet}
          />
        )}

        {tab === "play" && (
          <div className="space-y-6">
            {!running && (
              <ModeSelector
                mode={mode}
                onChangeMode={(next) => {
                  setMode(next);
                  syncUrlHash(
                    {
                      tab: "play",
                      playMode: next,
                      playSet: kanaSet,
                      sentenceTrack,
                      wordDirection,
                    },
                    "replace",
                  );
                }}
                kanaSet={kanaSet}
                onChangeSet={(next) => {
                  setKanaSet(next);
                  syncUrlHash(
                    {
                      tab: "play",
                      playMode: mode,
                      playSet: next,
                      sentenceTrack,
                      wordDirection,
                    },
                    "replace",
                  );
                }}
                selectedGroupIds={selectedGroupIds}
                onToggleGroupId={handleToggleGroup}
                sentenceTrack={sentenceTrack}
                onChangeSentenceTrack={(next) => {
                  setSentenceTrack(next);
                  syncUrlHash(
                    {
                      tab: "play",
                      playMode: mode,
                      playSet: kanaSet,
                      sentenceTrack: next,
                      wordDirection,
                    },
                    "replace",
                  );
                }}
                wordDirection={wordDirection}
                onChangeWordDirection={(next) => {
                  setWordDirection(next);
                  syncUrlHash(
                    {
                      tab: "play",
                      playMode: mode,
                      playSet: kanaSet,
                      sentenceTrack,
                      wordDirection: next,
                    },
                    "replace",
                  );
                }}
                unlockedSets={state.unlockedSets}
                bestAccuracy={state.bestAccuracy}
                currentAccuracy={currentSetAccuracy}
                lastRunSummary={lastRunSummary}
                onViewLastResults={() => lastRunSummary && setSummary(lastRunSummary)}
                fontClass={fontClass}
                customCharsLabel={customLabel}
                onClearCustomChars={() => {
                  setCustomChars(null);
                  setCustomLabel(null);
                }}
                onStart={() => void startRun()}
              />
            )}

            {running && mode === "sentences" && sentenceDeck[sentenceIndex] && (
              <SentenceArena
                sentence={sentenceDeck[sentenceIndex]}
                previousSentence={
                  sentenceIndex > 0 ? (sentenceDeck[sentenceIndex - 1] ?? null) : null
                }
                sentenceIndex={sentenceIndex}
                totalSentences={sentenceDeck.length}
                wordIndex={wordIndex}
                completedWords={samples.length}
                totalWords={sentenceDeck.reduce(
                  (sum, s) => sum + s.words.length,
                  0,
                )}
                elapsedMs={elapsedMs}
                mistakes={mistakes}
                accuracy={liveAccuracy}
                combo={combo}
                fontClass={fontClass}
                running={running}
                speechEnabled={state.speechEnabled}
                speechSupported={speechSupported}
                onToggleSpeech={handleToggleSpeech}
                onReplaySentence={handleReplaySentence}
                onWordResult={handleWordResult}
                onRestart={() => void startRun()}
                onStop={handleStop}
              />
            )}

            {running && mode === "translate" && sentenceDeck[sentenceIndex] && (
              <TranslateArena
                sentence={sentenceDeck[sentenceIndex]}
                previousSentence={
                  sentenceIndex > 0 ? (sentenceDeck[sentenceIndex - 1] ?? null) : null
                }
                sentenceIndex={sentenceIndex}
                totalSentences={sentenceDeck.length}
                wordIndex={wordIndex}
                completedWords={samples.length}
                totalWords={sentenceDeck.reduce(
                  (sum, s) => sum + s.words.length,
                  0,
                )}
                elapsedMs={elapsedMs}
                mistakes={mistakes}
                accuracy={liveAccuracy}
                combo={combo}
                fontClass={fontClass}
                running={running}
                speechEnabled={state.speechEnabled}
                speechSupported={speechSupported}
                onToggleSpeech={handleToggleSpeech}
                onReplaySentence={handleReplaySentence}
                onWordResult={handleWordResult}
                onRestart={() => void startRun()}
                onStop={handleStop}
              />
            )}

            {running && mode === "words" && wordDeck[wordIndex] && (
              <WordArena
                word={wordDeck[wordIndex]}
                previousWord={
                  wordIndex > 0 ? (wordDeck[wordIndex - 1] ?? null) : null
                }
                direction={wordDirection}
                onChangeDirection={(next) => {
                  setWordDirection(next);
                  syncUrlHash(
                    {
                      tab: "play",
                      playMode: mode,
                      playSet: kanaSet,
                      sentenceTrack,
                      wordDirection: next,
                    },
                    "replace",
                  );
                }}
                wordIndex={wordIndex}
                totalWords={wordDeck.length}
                elapsedMs={elapsedMs}
                mistakes={mistakes}
                accuracy={liveAccuracy}
                combo={combo}
                fontClass={fontClass}
                running={running}
                onWordResult={handleSingleWordResult}
                onRestart={() => void startRun()}
                onStop={handleStop}
              />
            )}

            {running && !isWordBasedMode(mode) && (
              <TypingArena
                mode={mode}
                activeEntry={activeEntry}
                fontClass={fontClass}
                running={running}
                completedCount={completedCount}
                targetCount={targetCount}
                elapsedMs={elapsedMs}
                mistakes={mistakes}
                accuracy={liveAccuracy}
                combo={combo}
                ghostSplits={ghostSplits}
                onAnswerResult={handleAnswerResult}
                onRestart={() => void startRun()}
                onStop={handleStop}
              />
            )}

            <SpeedDock
              samples={samples}
              heatmapEntries={
                customChars && activePool.length > 0
                  ? activePool
                  : kanaSet === "katakana"
                    ? KATAKANA_KANA
                    : BASIC_KANA
              }
              kanaStats={state.kanaStats}
              fontClass={fontClass}
              paceUnit={isWordBasedMode(mode) ? "WPM" : "KPM"}
              wordHeatmap={
                isWordBasedMode(mode)
                  ? {
                      words: wordHeatmapWords,
                      wordStats: state.wordStats,
                      paceProfile: wordPaceProfile,
                      masked: maskWordHeatmap,
                    }
                  : undefined
              }
            />
          </div>
        )}

        {tab === "stats" && (
          <StatsOverview
            state={state}
            fontClass={fontClass}
            onToggleUnlockAll={(enabled) =>
              setState((prev) => ({
                ...prev,
                unlockedSets: { ...prev.unlockedSets, unlockAllOverride: enabled },
              }))
            }
            onResetAll={() => void handleResetAll()}
          />
        )}

        {tab === "leaderboard" && (
          <LeaderboardView
            scoreStore={defaultScoreStore}
            nickname={state.nickname}
            onChangeNickname={(nick) =>
              setState((prev) => ({ ...prev, nickname: nick }))
            }
            refreshToken={leaderboardToken}
            activeMode={leaderboardMode}
            onChangeActiveMode={(next) => {
              setLeaderboardMode(next);
              syncUrlHash({ tab: "leaderboard", leaderboardMode: next }, "replace");
            }}
          />
        )}
      </main>

      <ResultsDialog
        summary={summary}
        unlockedSets={state.unlockedSets}
        bestAccuracy={state.bestAccuracy}
        fontClass={fontClass}
        onClose={() => setSummary(null)}
        onRetry={() => void startRun()}
        onDrillSlowest={handleDrillSlowest}
        onTrySentences={handleTrySentences}
        onViewLeaderboard={() => {
          setSummary(null);
          navigateTab("leaderboard");
        }}
      />

      <footer className="mt-10 border-t border-stone-200/80 bg-white/70 py-5 dark:border-stone-800 dark:bg-stone-900/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-stone-500 dark:text-stone-400">
          <span>
            Hiragana Dojo · {t.footerNote}{" "}
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
            >
              {t.footerGithub}
              <ExternalLink className="h-3 w-3" />
            </a>
          </span>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-stone-400 transition hover:text-stone-700 dark:text-stone-500 dark:hover:text-stone-300"
          >
            spidgorny/hiragana-dojo
          </a>
        </div>
      </footer>
    </div>
    </I18nProvider>
  );
}
