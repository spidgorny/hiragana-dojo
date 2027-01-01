import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  Flame,
  Keyboard,
  RotateCcw,
  Square,
  TriangleAlert,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { PracticeSentence, SentenceWord } from "../../data/sentences";
import {
  evaluateWordRomajiInput,
  getWordMaxRomajiLength,
  stepWordRomajiInput,
} from "../../engine/sentenceRomaji";
import { computeComboMultiplier } from "../../engine/session";
import { useI18n } from "../../i18n/context";
import { SENTENCE_TRANSLATIONS_RU } from "../../i18n/translations";
import { GhostProgressBar } from "./GhostProgressBar";

interface TranslateArenaProps {
  sentence: PracticeSentence;
  previousSentence: PracticeSentence | null;
  sentenceIndex: number;
  totalSentences: number;
  wordIndex: number;
  completedWords: number;
  totalWords: number;
  elapsedMs: number;
  mistakes: number;
  accuracy: number | null;
  combo: number;
  fontClass: string;
  running: boolean;
  speechEnabled: boolean;
  speechSupported: boolean;
  onToggleSpeech: () => void;
  onReplaySentence: (sentence: PracticeSentence) => void;
  onWordResult: (word: SentenceWord, ms: number, hadMistake: boolean) => void;
  onRestart: () => void;
  onStop: () => void;
}

export function TranslateArena({
  sentence,
  previousSentence,
  sentenceIndex,
  totalSentences,
  wordIndex,
  completedWords,
  totalWords,
  elapsedMs,
  mistakes,
  accuracy,
  combo,
  fontClass,
  running,
  speechEnabled,
  speechSupported,
  onToggleSpeech,
  onReplaySentence,
  onWordResult,
  onRestart,
  onStop,
}: TranslateArenaProps) {
  const { lang, t } = useI18n();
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
  const [showCues, setShowCues] = useState(true);
  const [peekLevel, setPeekLevel] = useState<0 | 1>(0);
  const [flashHint, setFlashHint] = useState<{
    romaji: string;
    gloss: string;
  } | null>(null);
  const [srFeedback, setSrFeedback] = useState("");

  const activeWord = sentence.words[wordIndex] ?? null;
  const maxLength = activeWord ? getWordMaxRomajiLength(activeWord) : 12;

  const getSentenceTranslation = (item: PracticeSentence) =>
    lang === "ru"
      ? (SENTENCE_TRANSLATIONS_RU[item.id] ?? item.english)
      : item.english;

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
  }, [sentence.id, wordIndex, running]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const triggerWrongFeedback = useCallback((word: SentenceWord) => {
    wordHadMistakeRef.current = true;
    setShakeKey((k) => k + 1);
    setFlashHint({ romaji: word.romaji, gloss: word.gloss });
    setSrFeedback(`Incorrect. ${word.gloss} is ${word.romaji} (${word.jp}).`);

    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlashHint(null);
    }, 1800);
  }, []);

  const handlePeek = useCallback(() => {
    if (!activeWord || !running) return;
    if (peekLevel === 0) {
      setPeekLevel(1);
      setSrFeedback(`Kana hint: ${activeWord.jp}`);
      return;
    }
    triggerWrongFeedback(activeWord);
    onWordResult(activeWord, 0, true);
  }, [activeWord, running, peekLevel, triggerWrongFeedback, onWordResult]);

  const processInput = useCallback(
    (rawValue: string) => {
      if (!activeWord || !running) return;

      if (/[^\x00-\x7f]/.test(rawValue)) {
        setImeDetected(true);
        return;
      }

      setImeDetected(false);
      const step = stepWordRomajiInput(typedRef.current, rawValue, activeWord);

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
        setSrFeedback(`Correct: ${activeWord.romaji}`);
        onWordResult(activeWord, ms, hadMistake);
        return;
      }

      typedRef.current = step.nextTyped;
      setTyped(step.nextTyped);

      if (step.shouldRecordMistake) {
        triggerWrongFeedback(activeWord);
        onWordResult(activeWord, 0, true);
      }
    },
    [activeWord, running, onWordResult, triggerWrongFeedback],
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

      if (e.key === "Tab") {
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
  }, [running, onStop, handlePeek, processInput]);

  if (!activeWord) {
    return null;
  }

  const multiplier = computeComboMultiplier(combo);
  const isWrong = evaluateWordRomajiInput(typed, activeWord) === "wrong";
  const primaryPrompt = getSentenceTranslation(sentence);

  return (
    <div className="space-y-3">
      <GhostProgressBar
        mode="translate"
        completedCount={completedWords}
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
        {/* Top-left sentence, combo & word cues toggle */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            {t.sentenceLabel} {sentenceIndex + 1} / {totalSentences} · L{sentence.level}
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
              setShowCues((prev) => !prev);
              inputRef.current?.focus();
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              showCues
                ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700"
            }`}
          >
            {showCues ? (
              <Eye className="h-3 w-3" />
            ) : (
              <EyeOff className="h-3 w-3" />
            )}
            {t.wordCuesLabel}
          </button>
        </div>

        {/* Top-right peek + run controls */}
        <div className="absolute right-4 top-4 flex items-center gap-1.5">
          {speechSupported && (
            <button
              type="button"
              aria-pressed={speechEnabled}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSpeech();
                inputRef.current?.focus();
              }}
              title={
                speechEnabled ? t.speechToggleOnTitle : t.speechToggleOffTitle
              }
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                speechEnabled
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950/80"
                  : "border-stone-200 bg-stone-50 text-stone-500 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700"
              }`}
            >
              {speechEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              {t.speechOnLabel}
            </button>
          )}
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

        {/* Single previous completed sentence */}
        {previousSentence && (
          <div className="mb-5 w-full max-w-3xl border-b border-stone-100 pb-4 dark:border-stone-800">
            <div
              key={previousSentence.id}
              className="animate-sentence-scroll-up flex flex-col items-center text-center opacity-90"
            >
              <div className="inline-flex items-center justify-center gap-1.5">
                <p
                  lang="ja"
                  className={`${fontClass} text-lg leading-snug font-medium text-emerald-700/90 sm:text-xl dark:text-emerald-400/90`}
                >
                  {previousSentence.words.map((w) => w.jp).join(" ")}
                </p>
                {speechSupported && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onReplaySentence(previousSentence);
                      inputRef.current?.focus();
                    }}
                    title={t.replaySentenceTitle}
                    aria-label={t.replaySentenceTitle}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-emerald-700/80 transition hover:bg-emerald-100 hover:text-emerald-800 dark:text-emerald-400/80 dark:hover:bg-emerald-950/70 dark:hover:text-emerald-300"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="font-mono text-[11px] leading-tight text-stone-400 dark:text-stone-500">
                {previousSentence.words.map((w) => w.romaji).join(" ")}
              </p>
              <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                {getSentenceTranslation(previousSentence)}
              </p>
            </div>
          </div>
        )}

        {/* Active phrase prompt + word-by-word romaji slots */}
        <div
          key={sentence.id}
          className={`animate-sentence-enter flex w-full flex-col items-center ${
            !previousSentence ? "mt-6" : ""
          }`}
        >
          <p className="max-w-2xl text-center text-2xl font-bold leading-snug text-stone-900 sm:text-3xl dark:text-stone-100">
            {primaryPrompt}
          </p>
          {lang === "ru" && (
            <p className="mt-1 text-center text-xs text-stone-500 dark:text-stone-400">
              {sentence.english}
            </p>
          )}

          {/* Word slots */}
          <div className="mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-x-2.5 gap-y-3">
            {sentence.words.map((word, idx) => {
              const isCompleted = idx < wordIndex;
              const isCurrent = idx === wordIndex;

              if (isCompleted) {
                return (
                  <div
                    key={`${sentence.id}-${idx}`}
                    className="flex flex-col items-center rounded-xl bg-emerald-50/70 px-2.5 py-1.5 dark:bg-emerald-950/30"
                  >
                    <span className="font-mono text-base font-bold leading-tight text-emerald-700 sm:text-lg dark:text-emerald-400">
                      {word.romaji}
                    </span>
                    <span
                      lang="ja"
                      className={`${fontClass} text-sm leading-tight text-stone-600 dark:text-stone-300`}
                    >
                      {word.jp}
                    </span>
                    <span className="text-[10px] leading-tight text-stone-400 dark:text-stone-500">
                      {word.gloss}
                    </span>
                  </div>
                );
              }

              if (isCurrent) {
                const slotCue = showCues
                  ? word.gloss
                  : "•".repeat(Math.min(6, Math.max(2, word.romaji.length)));
                return (
                  <div
                    key={`${sentence.id}-${idx}-${shakeKey}`}
                    className={`flex min-w-[3.5rem] flex-col items-center rounded-2xl border-2 px-3 py-1.5 transition-colors ${
                      isWrong
                        ? "border-rose-400 bg-rose-50 dark:border-rose-600 dark:bg-rose-950/40"
                        : "border-emerald-400 bg-emerald-50/80 dark:border-emerald-600 dark:bg-emerald-950/30"
                    } ${shakeKey > 0 && flashHint ? "animate-kana-shake" : ""}`}
                  >
                    {peekLevel >= 1 && (
                      <span
                        lang="ja"
                        className={`${fontClass} mb-0.5 text-2xl leading-none font-semibold text-stone-900 select-none dark:text-stone-100`}
                      >
                        {word.jp}
                      </span>
                    )}
                    <span
                      className={`text-sm font-semibold select-none ${
                        peekLevel >= 1
                          ? "text-xs text-stone-500 dark:text-stone-400"
                          : "text-stone-900 dark:text-stone-100"
                      }`}
                    >
                      {slotCue}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={`${sentence.id}-${idx}`}
                  className="flex flex-col items-center rounded-xl border border-dashed border-stone-200 px-2.5 py-1.5 text-xs text-stone-400 select-none dark:border-stone-700 dark:text-stone-500"
                >
                  {showCues ? word.gloss : "___"}
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact inline romaji display with fake blinking cursor */}
        <div className="relative mt-7 flex flex-col items-center">
          <label htmlFor={inputId} className="sr-only">
            Type romaji for {activeWord.gloss}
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
              if (e.key === "Tab") {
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
                {t.hintIdleTranslate}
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
