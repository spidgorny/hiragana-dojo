import { describe, expect, it, vi } from "vitest";
import { SENTENCES } from "../data/sentences";
import {
  formatSentenceForSpeech,
  isSpeechSupported,
  pickJapaneseVoice,
  speakJapanese,
  stopSpeech,
  warmUpJapaneseVoices,
  type SpeechRuntime,
} from "../engine/speech";

function makeVoice(
  overrides: Partial<SpeechSynthesisVoice> & { lang: string; name: string },
): SpeechSynthesisVoice {
  return {
    default: false,
    localService: true,
    voiceURI: overrides.name,
    ...overrides,
  };
}

class FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

function createFakeRuntime(voices: SpeechSynthesisVoice[] = []) {
  const speak = vi.fn();
  const cancel = vi.fn();
  const getVoices = vi.fn(() => voices);
  const addEventListener = vi.fn();
  const removeEventListener = vi.fn();

  const runtime: SpeechRuntime = {
    speechSynthesis: {
      speak,
      cancel,
      getVoices,
      addEventListener,
      removeEventListener,
    },
    SpeechSynthesisUtterance:
      FakeUtterance as unknown as typeof SpeechSynthesisUtterance,
  };

  return {
    runtime,
    speak,
    cancel,
    getVoices,
    addEventListener,
    removeEventListener,
  };
}

describe("browser speech synthesis helper", () => {
  it("joins sentence words without spaces for natural Japanese TTS", () => {
    const sushi = SENTENCES.find((s) => s.id === "l1-sushi")!;
    expect(formatSentenceForSpeech(sushi)).toBe("かれはすしをたべます");
  });

  it("detects runtime support safely", () => {
    expect(isSpeechSupported(null)).toBe(false);
    expect(isSpeechSupported({})).toBe(false);
    const { runtime } = createFakeRuntime();
    expect(isSpeechSupported(runtime)).toBe(true);
  });

  it("picks default ja-JP voice first, then ja-JP, then generic ja", () => {
    const en = makeVoice({ name: "Samantha", lang: "en-US", default: true });
    const jaGeneric = makeVoice({ name: "Generic JP", lang: "ja" });
    const jaJp = makeVoice({ name: "Kyoko", lang: "ja-JP" });
    const jaJpDefault = makeVoice({
      name: "O-ren",
      lang: "ja_JP",
      default: true,
    });

    expect(pickJapaneseVoice([en])).toBeNull();
    expect(pickJapaneseVoice([en, jaGeneric])).toBe(jaGeneric);
    expect(pickJapaneseVoice([en, jaGeneric, jaJp])).toBe(jaJp);
    expect(pickJapaneseVoice([en, jaGeneric, jaJp, jaJpDefault])).toBe(
      jaJpDefault,
    );
  });

  it("cancels previous speech, configures ja-JP utterance, and speaks", () => {
    const kyoko = makeVoice({ name: "Kyoko", lang: "ja-JP", default: true });
    const { runtime, speak, cancel } = createFakeRuntime([kyoko]);

    const ok = speakJapanese("かれはすしをたべます", { runtime });
    expect(ok).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);

    const utterance = speak.mock.calls[0]?.[0] as unknown as FakeUtterance;
    expect(utterance.text).toBe("かれはすしをたべます");
    expect(utterance.lang).toBe("ja-JP");
    expect(utterance.rate).toBe(0.95);
    expect(utterance.voice).toBe(kyoko);
  });

  it("returns false for empty text or unsupported runtimes", () => {
    const { runtime, speak } = createFakeRuntime();
    expect(speakJapanese("   ", { runtime })).toBe(false);
    expect(speak).not.toHaveBeenCalled();
    expect(speakJapanese("すし", { runtime: {} })).toBe(false);
  });

  it("cancels speech via stopSpeech and registers/cleans up voice warm-up", () => {
    const { runtime, cancel, getVoices, addEventListener, removeEventListener } =
      createFakeRuntime();

    stopSpeech(runtime);
    expect(cancel).toHaveBeenCalledTimes(1);

    const cleanup = warmUpJapaneseVoices(runtime);
    expect(getVoices).toHaveBeenCalledTimes(1);
    expect(addEventListener).toHaveBeenCalledWith(
      "voiceschanged",
      expect.any(Function),
    );

    cleanup();
    expect(removeEventListener).toHaveBeenCalledWith(
      "voiceschanged",
      expect.any(Function),
    );
  });
});
