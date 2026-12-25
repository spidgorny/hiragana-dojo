import { describe, expect, it } from "vitest";
import { KATAKANA_GROUPS } from "../data/katakana";
import { SENTENCES } from "../data/sentences";
import { VISUAL_GROUPS } from "../data/visualGroups";
import { BADGE_DEFINITIONS, DOJO_RANKS } from "../engine/badges";
import {
  BADGE_TRANSLATIONS_RU,
  GROUP_NAMES_RU,
  RANK_NAMES_RU,
  SENTENCE_TRANSLATIONS_RU,
  TRANSLATIONS,
  detectBrowserLanguage,
} from "../i18n/translations";
import { STORAGE_KEY, loadDojoState } from "../store/storage";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

describe("i18n localization and browser auto-detection", () => {
  it("detects Russian or English following browser locale priority", () => {
    expect(detectBrowserLanguage(["ru-RU", "en-US"], "en-US")).toBe("ru");
    expect(detectBrowserLanguage(["en-US", "ru-RU"], "ru-RU")).toBe("en");
    expect(detectBrowserLanguage(["de-DE", "ru"], "de-DE")).toBe("ru");
    expect(detectBrowserLanguage(["fr-FR"], "fr-FR")).toBe("en");
    expect(detectBrowserLanguage([], null)).toBe("en");
    expect(detectBrowserLanguage(null, "ru-BY")).toBe("ru");
  });

  it("keeps EN and RU translation dictionaries in sync with non-empty values", () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    const ruKeys = Object.keys(TRANSLATIONS.ru).sort();
    expect(ruKeys).toEqual(enKeys);

    for (const key of enKeys as Array<keyof typeof TRANSLATIONS.en>) {
      expect(TRANSLATIONS.en[key].trim().length, `Empty EN key: ${key}`).toBeGreaterThan(0);
      expect(TRANSLATIONS.ru[key].trim().length, `Empty RU key: ${key}`).toBeGreaterThan(0);
    }
  });

  it("covers all ranks, badges, lookalike groups, and all 90 sentences in Russian", () => {
    for (const rank of DOJO_RANKS) {
      expect(RANK_NAMES_RU[rank.name], `Missing RU rank: ${rank.name}`).toBeTruthy();
    }

    for (const badge of BADGE_DEFINITIONS) {
      const tr = BADGE_TRANSLATIONS_RU[badge.id];
      expect(tr?.name, `Missing RU badge name: ${badge.id}`).toBeTruthy();
      expect(tr?.description, `Missing RU badge desc: ${badge.id}`).toBeTruthy();
    }

    for (const g of [...VISUAL_GROUPS, ...KATAKANA_GROUPS]) {
      expect(GROUP_NAMES_RU[g.id], `Missing RU group name: ${g.id}`).toBeTruthy();
    }

    for (const sentence of SENTENCES) {
      const ru = SENTENCE_TRANSLATIONS_RU[sentence.id];
      expect(ru, `Missing RU sentence translation: ${sentence.id}`).toBeTruthy();
      expect(ru).toBe(ru.toLowerCase());
    }
  });

  it("persists explicit language override and leaves missing/invalid undefined for auto-detection", () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1 }));
    expect(loadDojoState(storage).language).toBeUndefined();

    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, language: "ru" }));
    expect(loadDojoState(storage).language).toBe("ru");

    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, language: "en" }));
    expect(loadDojoState(storage).language).toBe("en");

    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, language: "jp" }));
    expect(loadDojoState(storage).language).toBeUndefined();
  });
});
