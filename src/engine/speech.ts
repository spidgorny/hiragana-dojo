import type { PracticeSentence } from "../data/sentences";

export interface SpeechRuntime {
  speechSynthesis?: Pick<
    SpeechSynthesis,
    "speak" | "cancel" | "getVoices" | "addEventListener" | "removeEventListener"
  >;
  SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance;
}

export interface SpeakJapaneseOptions {
  rate?: number;
  cancelPrevious?: boolean;
  runtime?: SpeechRuntime;
}

function getDefaultRuntime(): SpeechRuntime | null {
  if (typeof window === "undefined") return null;
  return window as unknown as SpeechRuntime;
}

export function isSpeechSupported(
  runtime: SpeechRuntime | null = getDefaultRuntime(),
): boolean {
  if (!runtime) return false;
  return (
    typeof runtime.speechSynthesis !== "undefined" &&
    runtime.speechSynthesis !== null &&
    typeof runtime.speechSynthesis.speak === "function" &&
    typeof runtime.SpeechSynthesisUtterance === "function"
  );
}

/**
 * Joins kana words without spaces so Japanese speech synthesis reads
 * particles (like は / を / へ) and phrase rhythm naturally.
 */
export function formatSentenceForSpeech(
  sentence: Pick<PracticeSentence, "words">,
): string {
  return sentence.words
    .map((word) => word.jp.trim())
    .filter(Boolean)
    .join("");
}

/**
 * Picks the best available Japanese voice from the browser voice list.
 */
export function pickJapaneseVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  const japaneseVoices = voices.filter((voice) =>
    voice.lang.trim().toLowerCase().replace("_", "-").startsWith("ja"),
  );
  if (japaneseVoices.length === 0) return null;

  const isExactJaJp = (voice: SpeechSynthesisVoice) =>
    voice.lang.trim().toLowerCase().replace("_", "-") === "ja-jp";

  return (
    japaneseVoices.find((v) => isExactJaJp(v) && v.default) ??
    japaneseVoices.find((v) => isExactJaJp(v)) ??
    japaneseVoices.find((v) => v.default) ??
    japaneseVoices[0] ??
    null
  );
}

/**
 * Speaks Japanese text using the browser's Web Speech API.
 * Returns true if speech was queued, false if unavailable or empty.
 */
export function speakJapanese(
  text: string,
  options: SpeakJapaneseOptions = {},
): boolean {
  const runtime = options.runtime ?? getDefaultRuntime();
  if (!isSpeechSupported(runtime) || !runtime?.speechSynthesis || !runtime.SpeechSynthesisUtterance) {
    return false;
  }

  const trimmed = text.trim();
  if (!trimmed) return false;

  try {
    if (options.cancelPrevious !== false) {
      runtime.speechSynthesis.cancel();
    }

    const utterance = new runtime.SpeechSynthesisUtterance(trimmed);
    utterance.lang = "ja-JP";
    utterance.rate = options.rate ?? 0.95;

    const voices =
      typeof runtime.speechSynthesis.getVoices === "function"
        ? runtime.speechSynthesis.getVoices()
        : [];
    const voice = pickJapaneseVoice(voices);
    if (voice) {
      utterance.voice = voice;
    }

    runtime.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeech(
  runtime: SpeechRuntime | null = getDefaultRuntime(),
): void {
  if (!runtime?.speechSynthesis || typeof runtime.speechSynthesis.cancel !== "function") {
    return;
  }
  try {
    runtime.speechSynthesis.cancel();
  } catch {
    // ignore browser speech cancellation errors
  }
}

/**
 * Triggers initial voice list loading in browsers (like Chromium) where
 * speechSynthesis.getVoices() populates asynchronously.
 */
export function warmUpJapaneseVoices(
  runtime: SpeechRuntime | null = getDefaultRuntime(),
): () => void {
  if (!isSpeechSupported(runtime) || !runtime?.speechSynthesis) {
    return () => {};
  }

  const synth = runtime.speechSynthesis;
  const load = () => {
    try {
      synth.getVoices();
    } catch {
      // ignore
    }
  };

  load();

  if (typeof synth.addEventListener === "function") {
    synth.addEventListener("voiceschanged", load);
    return () => {
      if (typeof synth.removeEventListener === "function") {
        synth.removeEventListener("voiceschanged", load);
      }
    };
  }

  return () => {};
}
