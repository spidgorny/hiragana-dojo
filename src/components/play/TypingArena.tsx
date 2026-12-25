import { useCallback, useEffect, useRef, useState } from "react";
import {
  Flame,
  Keyboard,
  RotateCcw,
  Square,
  TriangleAlert,
} from "lucide-react";
import type { KanaEntry } from "../../data/kana";
import { evaluateRomajiInput } from "../../engine/romaji";
import {
  computeComboMultiplier,
  type GameMode,
} from "../../engine/session";
import { GhostProgressBar } from "./GhostProgressBar";

interface TypingArenaProps {
  mode: GameMode;
  activeEntry: KanaEntry | null;
  fontClass: string;
  running: boolean;
  completedCount: number;
  targetCount: number;
  elapsedMs: number;
  mistakes: number;
  combo: number;
  ghostSplits?: readonly number[];
  onAnswerResult: (entry: KanaEntry, ms: number, hadMistake: boolean) => void;
  onRestart: () => void;
  onStop: () => void;
}

export function TypingArena({
  mode,
  activeEntry,
  fontClass,
  running,
  completedCount,
  targetCount,
  elapsedMs,
  mistakes,
  combo,
  ghostSplits,
  onAnswerResult,
  onRestart,
  onStop,
}: TypingArenaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);
  const cardStartRef = useRef<number>(Date.now());
  const cardHadMistakeRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  const [typed, setTyped] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [imeDetected, setImeDetected] = useState(false);
  const [flashHint, setFlashHint] = useState<{
    romaji: string;
    mnemonic: string;
  } | null>(null);
  const [srFeedback, setSrFeedback] = useState("");

  // Reset per-card state when active character changes
  useEffect(() => {
    cardStartRef.current = Date.now();
    cardHadMistakeRef.current = false;
    setTyped("");
    setFlashHint(null);
    if (running) {
      inputRef.current?.focus();
    }
  }, [activeEntry?.char, completedCount, running]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const triggerWrongFeedback = useCallback((entry: KanaEntry) => {
    cardHadMistakeRef.current = true;
    setShakeKey((k) => k + 1);
    setTyped("");
    setFlashHint({ romaji: entry.romaji, mnemonic: entry.mnemonic });
    setSrFeedback(`Incorrect. ${entry.char} is ${entry.romaji}.`);

    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlashHint(null);
    }, 1500);
  }, []);

  const processInput = useCallback(
    (rawValue: string) => {
      if (!activeEntry || !running) return;

      // Detect Japanese/non-Latin characters typed outside composition
      if (/[^\x00-\x7f]/.test(rawValue)) {
        setImeDetected(true);
        return;
      }

      setImeDetected(false);
      const state = evaluateRomajiInput(rawValue, activeEntry);

      if (state === "empty") {
        setTyped("");
        return;
      }

      if (state === "exact") {
        const ms = Math.max(80, Date.now() - cardStartRef.current);
        const hadMistake = cardHadMistakeRef.current;
        setTyped("");
        setSrFeedback(`Correct: ${activeEntry.romaji}`);
        onAnswerResult(activeEntry, ms, hadMistake);
        return;
      }

      if (state === "prefix") {
        setTyped(rawValue.toLowerCase());
        return;
      }

      // Wrong answer: record mistake, shake, flash correct romaji
      triggerWrongFeedback(activeEntry);
      // Immediately notify mistake without advancing card (pass 0 ms marker)
      onAnswerResult(activeEntry, 0, true);
    },
    [activeEntry, running, onAnswerResult, triggerWrongFeedback],
  );

  // Global keyboard shortcuts: Esc stops, refocus on any printable click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!running) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onStop();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [running, onStop]);

  const multiplier = computeComboMultiplier(combo);

  if (!activeEntry) {
    return null;
  }

  return (
    <div className="space-y-3">
      <GhostProgressBar
        mode={mode}
        completedCount={completedCount}
        targetCount={targetCount}
        elapsedMs={elapsedMs}
        mistakes={mistakes}
        ghostSplits={ghostSplits}
      />

      {imeDetected && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <TriangleAlert className="h-4 w-4 shrink-0" />
          Japanese IME detected — switch to Latin/English keyboard to type romaji.
        </div>
      )}

      <div
        onClick={() => inputRef.current?.focus()}
        className="relative flex min-h-[290px] cursor-text flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white px-6 py-10 shadow-sm dark:border-stone-800 dark:bg-stone-900"
      >
        {/* Top-left combo pill */}
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
              combo >= 5
                ? "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300"
                : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            {combo} streak · ×{multiplier}
          </span>
        </div>

        {/* Top-right run controls */}
        <div className="absolute right-4 top-4 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRestart();
              inputRef.current?.focus();
            }}
            title="Restart run"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStop();
            }}
            title="Stop run (Esc)"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Square className="h-3 w-3 fill-current" />
            Stop
          </button>
        </div>

        {/* Active hiragana */}
        <div
          key={shakeKey}
          className={shakeKey > 0 && flashHint ? "animate-kana-shake" : ""}
        >
          <span
            lang="ja"
            className={`${fontClass} block text-center text-8xl leading-none font-semibold text-stone-900 select-none sm:text-9xl dark:text-stone-100`}
          >
            {activeEntry.char}
          </span>
        </div>

        {/* Visible minimal input */}
        <div className="mt-8 flex w-full max-w-xs flex-col items-center">
          <input
            ref={inputRef}
            type="text"
            value={typed}
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            aria-label={`Type romaji for ${activeEntry.char}`}
            placeholder="type romaji..."
            onCompositionStart={() => {
              isComposingRef.current = true;
              setImeDetected(true);
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              const value = e.currentTarget.value;
              if (/[^\x00-\x7f]/.test(value)) {
                setImeDetected(true);
                setTyped("");
                return;
              }
              setImeDetected(false);
              processInput(value);
            }}
            onChange={(e) => {
              const native = e.nativeEvent as InputEvent;
              if (isComposingRef.current || native.isComposing) {
                setImeDetected(true);
                return;
              }
              processInput(e.target.value);
            }}
            className="w-full rounded-xl border-2 border-stone-200 bg-stone-50 px-4 py-2.5 text-center font-mono text-2xl font-bold tracking-widest text-stone-900 placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-stone-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:focus:border-emerald-500"
          />

          <div className="mt-3 min-h-[42px] text-center">
            {flashHint ? (
              <div className="space-y-0.5">
                <p className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
                  → {flashHint.romaji}
                </p>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  {flashHint.mnemonic}
                </p>
              </div>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-xs text-stone-400 dark:text-stone-500">
                <Keyboard className="h-3.5 w-3.5" />
                Auto-advances on match · Esc to stop
              </p>
            )}
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {srFeedback}
        </span>
      </div>
    </div>
  );
}
