import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ArrowRightLeft,
  Eye,
  Flame,
  Keyboard,
  RotateCcw,
  Square,
  TriangleAlert,
} from "lucide-react";
import type { PracticeWord, WordDirection } from "../../data/words";
import {
  evaluateWordRomajiInput,
  getWordMaxRomajiLength,
  stepWordRomajiInput,
} from "../../engine/sentenceRomaji";
import { computeComboMultiplier } from "../../engine/session";
import { useI18n } from "../../i18n/context";
import { GhostProgressBar } from "./GhostProgressBar";

interface WordArenaProps {
  word: PracticeWord;
  previousWord: PracticeWord | null;
  direction: WordDirection;
  onChangeDirection: (dir: WordDirection) => void;
  wordIndex: number;
  totalWords: number;
  elapsedMs: number;
  mistakes: number;
  accuracy: number | null;
  combo: number;
  fontClass: string;
  running: boolean;
  onWordResult: (word: PracticeWord, ms: number, hadMistake: boolean) => void;
  onRestart: () => void;
  onStop: () => void;
}

export function WordArena({
  word,
  previousWord,
  direction,
  onChangeDirection,
  wordIndex,
  totalWords,
  elapsedMs,
  mistakes,
  accuracy,
  combo,
  fontClass,
  running,
  onWordResult,
  onRestart,
  onStop,
}: WordArenaProps) {
  const { t } = useI18n();
  const inputId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);
  const typedRef = useRef("");
  const wordStartRef = useRef<number>(Date.now());
  const wordHadMistakeRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  const [typed, setTyped] = useState("");
  const [isFocused, setIsFocused] = useState(true);
  const [shakeKey, setShakeKey] = useState(0);
  const [imeDetected, setImeDetected] = useState(false);
  const [peekLevel, setPeekLevel] = useState<0 | 1>(0);
  const [flashHint, setFlashHint] = useState<{
    romaji: string;
    gloss: string;
  } | null>(null);
  const [srFeedback, setSrFeedback] = useState("");

  const maxLength = getWordMaxRomajiLength(word);
  const isEnPrompt = direction === "en-to-romaji";

  useEffect(() => {
    wordStartRef.current = Date.now();
    wordHadMistakeRef.current = false;
    typedRef.current = "";
    setTyped("");
    setPeekLevel(0);
    setFlashHint(null);
    if (running) {
      inputRef.current?.focus();
    }
  }, [word.id, direction, running]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const triggerWrongFeedback = useCallback((current: PracticeWord) => {
    wordHadMistakeRef.current = true;
    setShakeKey((k) => k + 1);
    setFlashHint({ romaji: current.romaji, gloss: current.gloss });
    setSrFeedback(
      `Incorrect. ${current.jp} (${current.gloss}) is ${current.romaji}.`,
    );

    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlashHint(null);
    }, 1800);
  }, []);

  const handlePeek = useCallback(() => {
    if (!running || !isEnPrompt) return;
    if (peekLevel === 0) {
      setPeekLevel(1);
      setSrFeedback(`Kana hint: ${word.jp}`);
      return;
    }
    triggerWrongFeedback(word);
    onWordResult(word, 0, true);
  }, [running, isEnPrompt, peekLevel, word, triggerWrongFeedback, onWordResult]);

  const processInput = useCallback(
    (rawValue: string) => {
      if (!running) return;

      if (/[^\x00-\x7f]/.test(rawValue)) {
        setImeDetected(true);
        return;
      }

      setImeDetected(false);
      const step = stepWordRomajiInput(typedRef.current, rawValue, word);

      if (!step.changed) {
        return;
      }

      if (step.matchState === "exact") {
        const ms = Math.max(80, Date.now() - wordStartRef.current);
        const hadMistake = wordHadMistakeRef.current;
        typedRef.current = "";
        setTyped("");
        wordStartRef.current = Date.now();
        wordHadMistakeRef.current = false;
        setSrFeedback(`Correct: ${word.romaji}`);
        onWordResult(word, ms, hadMistake);
        return;
      }

      typedRef.current = step.nextTyped;
      setTyped(step.nextTyped);

      if (step.shouldRecordMistake) {
        triggerWrongFeedback(word);
        onWordResult(word, 0, true);
      }
    },
    [running, word, onWordResult, triggerWrongFeedback],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!running) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onStop();
        return;
      }

      if (
        document.activeElement === inputRef.current ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector("dialog[open]")
      ) {
        return;
      }

      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Tab" && isEnPrompt) {
        e.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
        handlePeek();
      } else if (e.key === " ") {
        e.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
      } else if (e.key === "Backspace") {
        e.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
        processInput(typedRef.current.slice(0, -1));
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
        processInput(typedRef.current + e.key);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [running, isEnPrompt, onStop, handlePeek, processInput]);

  const multiplier = computeComboMultiplier(combo);
  const isWrong = evaluateWordRomajiInput(typed, word) === "wrong";

  return (
    <div className="space-y-3">
      <GhostProgressBar
        mode="words"
        completedCount={wordIndex}
        targetCount={totalWords}
        elapsedMs={elapsedMs}
        mistakes={mistakes}
        accuracy={accuracy}
      />

      {imeDetected && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {t.imeWarning}
        </div>
      )}

      <div
        onClick={() => inputRef.current?.focus()}
        className="relative flex min-h-[300px] cursor-text flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white px-6 pt-14 pb-10 shadow-sm dark:border-stone-800 dark:bg-stone-900"
      >
        {/* Top-left word counter, combo & direction toggle */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            {t.wordLabel} {wordIndex + 1} / {totalWords} · L{word.level}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
              combo >= 5
                ? "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300"
                : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            {combo} {t.streak} · ×{multiplier}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeDirection(isEnPrompt ? "jp-to-romaji" : "en-to-romaji");
              inputRef.current?.focus();
            }}
            className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 transition hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
          >
            <ArrowRightLeft className="h-3 w-3" />
            {isEnPrompt ? t.dirEnToRomaji : t.dirJpToRomaji}
          </button>
        </div>

        {/* Top-right peek + run controls */}
        <div className="absolute right-4 top-4 flex items-center gap-1.5">
          {isEnPrompt && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePeek();
                inputRef.current?.focus();
              }}
              title={`${peekLevel === 0 ? t.peekKanaBtn : t.revealWordBtn} (Tab)`}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                peekLevel === 0
                  ? "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                  : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {peekLevel === 0 ? t.peekKanaBtn : t.revealWordBtn}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRestart();
              inputRef.current?.focus();
            }}
            title={t.restart}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.restart}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStop();
            }}
            title={`${t.stop} (Esc)`}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Square className="h-3 w-3 fill-current" />
            {t.stop}
          </button>
        </div>

        {/* Single previous completed word */}
        {previousWord && (
          <div className="mb-5 w-full max-w-xl border-b border-stone-100 pb-3 dark:border-stone-800">
            <div
              key={previousWord.id}
              className="animate-sentence-scroll-up flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5 text-center opacity-90"
            >
              <span
                lang="ja"
                className={`${fontClass} text-lg font-medium text-emerald-700/90 dark:text-emerald-400/90`}
              >
                {previousWord.jp}
              </span>
              <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
                {previousWord.romaji}
              </span>
              <span className="text-xs text-stone-600 dark:text-stone-400">
                {previousWord.gloss}
              </span>
            </div>
          </div>
        )}

        {/* Active word hero */}
        <div
          key={`${word.id}-${direction}-${shakeKey}`}
          className={`flex flex-col items-center ${!previousWord ? "mt-6" : ""} ${
            shakeKey > 0 && flashHint ? "animate-kana-shake" : ""
          }`}
        >
          {isEnPrompt ? (
            <>
              <p className="text-center text-3xl font-bold text-stone-900 select-none sm:text-4xl dark:text-stone-100">
                {word.gloss}
              </p>
              {peekLevel >= 1 && (
                <p
                  lang="ja"
                  className={`${fontClass} mt-3 text-3xl font-semibold text-emerald-700 select-none dark:text-emerald-400`}
                >
                  {word.jp}
                </p>
              )}
            </>
          ) : (
            <>
              <p
                lang="ja"
                className={`${fontClass} text-5xl leading-none font-semibold text-stone-900 select-none sm:text-6xl dark:text-stone-100`}
              >
                {word.jp}
              </p>
              <p className="mt-3 text-center text-xs text-stone-500 sm:text-sm dark:text-stone-400">
                {word.gloss}
              </p>
            </>
          )}
        </div>

        {/* Compact inline romaji display with fake blinking cursor */}
        <div className="relative mt-7 flex flex-col items-center">
          <label htmlFor={inputId} className="sr-only">
            Type romaji for {isEnPrompt ? word.gloss : word.jp}
          </label>
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            value={typed}
            maxLength={maxLength}
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            enterKeyHint="done"
            aria-invalid={isWrong || undefined}
            aria-describedby={hintId}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Tab" && isEnPrompt) {
                e.preventDefault();
                handlePeek();
                return;
              }
              if (
                e.key === "ArrowLeft" ||
                e.key === "ArrowRight" ||
                e.key === "Home" ||
                e.key === "End"
              ) {
                e.preventDefault();
              }
            }}
            onCompositionStart={() => {
              isComposingRef.current = true;
              setImeDetected(true);
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              const value = e.currentTarget.value;
              if (/[^\x00-\x7f]/.test(value)) {
                setImeDetected(true);
                e.currentTarget.value = typedRef.current;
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
            className="peer sr-only"
          />

          <div
            aria-hidden="true"
            onClick={() => inputRef.current?.focus()}
            className={`inline-flex min-h-12 min-w-[6rem] items-center justify-center border-b-2 px-3 pb-1 font-mono text-2xl font-bold tracking-[0.14em] transition-colors peer-focus-visible:rounded-lg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-emerald-500 sm:text-3xl ${
              isWrong
                ? "border-rose-500"
                : isFocused
                  ? "border-emerald-500"
                  : "border-stone-300 dark:border-stone-700"
            }`}
          >
            {typed && (
              <span
                className={
                  isWrong
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-stone-900 dark:text-stone-100"
                }
              >
                {typed}
              </span>
            )}
            <span
              className={`inline-block h-7 w-[2.5px] rounded-full ${
                typed.length > 0 ? "ml-0.5" : ""
              } ${isWrong ? "bg-rose-500" : "bg-emerald-500"} ${
                isFocused ? "animate-caret-blink" : "opacity-30"
              }`}
            />
          </div>

          <div id={hintId} className="mt-3 min-h-[36px] text-center">
            {flashHint ? (
              <p className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
                → {flashHint.romaji}
                <span className="ml-2 font-sans text-xs font-normal text-stone-600 dark:text-stone-400">
                  · {flashHint.gloss}
                </span>
              </p>
            ) : !isFocused ? (
              <p className="inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                <Keyboard className="h-3.5 w-3.5" />
                {t.hintResume}
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-xs text-stone-400 dark:text-stone-500">
                <Keyboard className="h-3.5 w-3.5" />
                {isEnPrompt ? t.hintIdleWordEn : t.hintIdleWordJp}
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
