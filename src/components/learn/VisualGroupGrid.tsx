import { useMemo, useState } from "react";
import { Eye, EyeOff, Lock, Play, RotateCcw, Search, Type } from "lucide-react";
import {
  BASIC_KANA,
  COMBO_KANA,
  DAKUTEN_KANA,
  KANA_BY_CHAR,
  KATAKANA_KANA,
  type KanaEntry,
  type KanaSet,
} from "../../data/kana";
import { KATAKANA_GROUPS, type KatakanaGroupId } from "../../data/katakana";
import { VISUAL_GROUPS, type VisualGroupId } from "../../data/visualGroups";
import type { BestSetAccuracy } from "../../store/storage";
import { KanaFlipCard, type SimpleKanaStat } from "./KanaFlipCard";

export type FontStyle = "print" | "handwriting";

interface VisualGroupGridProps {
  fontStyle: FontStyle;
  onChangeFontStyle: (style: FontStyle) => void;
  kanaStats: Record<string, SimpleKanaStat>;
  unlockedSets: { dakuten: boolean; combo: boolean; unlockAllOverride: boolean };
  bestAccuracy: BestSetAccuracy;
  currentAccuracy: { basic: number | null; dakuten: number | null };
  onDrillGroup: (groupId: VisualGroupId) => void;
  onDrillKatakanaGroup: (groupId: KatakanaGroupId) => void;
  onDrillSet: (set: KanaSet) => void;
}

export function VisualGroupGrid({
  fontStyle,
  onChangeFontStyle,
  kanaStats,
  unlockedSets,
  bestAccuracy,
  currentAccuracy,
  onDrillGroup,
  onDrillKatakanaGroup,
  onDrillSet,
}: VisualGroupGridProps) {
  const [activeSet, setActiveSet] = useState<KanaSet>("basic");
  const [search, setSearch] = useState("");
  const [flippedChars, setFlippedChars] = useState<Set<string>>(() => new Set());

  const fontClass =
    fontStyle === "handwriting" ? "font-kana-handwriting" : "font-kana-print";

  const matchesSearch = (entry: KanaEntry, q: string) => {
    if (!q) return true;
    return (
      entry.char.includes(q) ||
      entry.romaji.toLowerCase().includes(q) ||
      entry.aliases.some((a) => a.toLowerCase().includes(q)) ||
      entry.mnemonic.toLowerCase().includes(q)
    );
  };

  const query = search.trim().toLowerCase();

  const toggleCard = (ch: string) => {
    setFlippedChars((prev) => {
      const next = new Set(prev);
      if (next.has(ch)) {
        next.delete(ch);
      } else {
        next.add(ch);
      }
      return next;
    });
  };

  const visibleEntries = useMemo(() => {
    const pool =
      activeSet === "basic"
        ? BASIC_KANA
        : activeSet === "dakuten"
          ? DAKUTEN_KANA
          : activeSet === "katakana"
            ? KATAKANA_KANA
            : COMBO_KANA;
    return pool.filter((e) => matchesSearch(e, query));
  }, [activeSet, query]);

  const allVisibleFlipped =
    visibleEntries.length > 0 &&
    visibleEntries.every((e) => flippedChars.has(e.char));

  const toggleAllVisible = () => {
    setFlippedChars((prev) => {
      const next = new Set(prev);
      if (allVisibleFlipped) {
        for (const e of visibleEntries) next.delete(e.char);
      } else {
        for (const e of visibleEntries) next.add(e.char);
      }
      return next;
    });
  };

  const dakutenUnlocked = unlockedSets.dakuten || unlockedSets.unlockAllOverride;
  const comboUnlocked = unlockedSets.combo || unlockedSets.unlockAllOverride;

  return (
    <div className="space-y-6">
      {/* Intro & Controls */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              Visual Lookalike Families
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              Grouped by shape, not textbook rows. Flip any card to see its romaji,
              original mnemonic, and confusable twins side by side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-1 dark:border-stone-700 dark:bg-stone-800">
              <button
                type="button"
                onClick={() => onChangeFontStyle("print")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  fontStyle === "print"
                    ? "bg-white text-stone-900 shadow-sm dark:bg-stone-900 dark:text-stone-100"
                    : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => onChangeFontStyle("handwriting")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  fontStyle === "handwriting"
                    ? "bg-white text-stone-900 shadow-sm dark:bg-stone-900 dark:text-stone-100"
                    : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                }`}
              >
                <span lang="ja" className="font-kana-handwriting text-sm leading-none">
                  さ
                </span>
                Handwriting
              </button>
            </div>

            <button
              type="button"
              onClick={toggleAllVisible}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
            >
              {allVisibleFlipped ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide all
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Reveal all
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setFlippedChars(new Set())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Set selector + search */}
        <div className="mt-4 flex flex-col gap-3 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-stone-800">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "basic", label: "Basic 46", unlocked: true },
                { id: "katakana", label: "Katakana 46", unlocked: true },
                {
                  id: "dakuten",
                  label: "Dakuten 25",
                  unlocked: dakutenUnlocked,
                },
                { id: "combo", label: "Combos 33", unlocked: comboUnlocked },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSet(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeSet === tab.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                }`}
              >
                {!tab.unlocked && <Lock className="h-3 w-3 opacity-80" />}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter kana, romaji, hint..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-1.5 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
        </div>
      </div>

      {/* Basic 46: 12 visual families */}
      {activeSet === "basic" && (
        <div className="space-y-6">
          {VISUAL_GROUPS.map((group) => {
            const entries = group.chars
              .map((ch) => KANA_BY_CHAR.get(ch)!)
              .filter((e) => matchesSearch(e, query));
            if (entries.length === 0) return null;

            return (
              <section
                key={group.id}
                className="rounded-2xl border border-stone-200 bg-stone-100/60 p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900/50"
              >
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                        {group.name}
                      </h3>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-stone-600 shadow-xs dark:bg-stone-800 dark:text-stone-300">
                        {group.link}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                      {group.tip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDrillGroup(group.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Drill this group
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {entries.map((entry) => (
                    <KanaFlipCard
                      key={entry.char}
                      entry={entry}
                      flipped={flippedChars.has(entry.char)}
                      onToggle={() => toggleCard(entry.char)}
                      fontClass={fontClass}
                      stat={kanaStats[entry.char]}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Katakana 46: 11 visual families */}
      {activeSet === "katakana" && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-100/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-stone-800 dark:bg-stone-900/50">
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Katakana Visual Lookalike Families (46)
              </h3>
              <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                All 46 basic katakana grouped by visual traps (like シ/ツ/ソ/ン and コ/ユ/ヨ/ロ). Practice them before mixed katakana sentences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDrillSet("katakana")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Drill all 46 Katakana
            </button>
          </div>

          {KATAKANA_GROUPS.map((group) => {
            const entries = group.chars
              .map((ch) => KANA_BY_CHAR.get(ch)!)
              .filter((e) => matchesSearch(e, query));
            if (entries.length === 0) return null;

            return (
              <section
                key={group.id}
                className="rounded-2xl border border-stone-200 bg-stone-100/60 p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900/50"
              >
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                        {group.name}
                      </h3>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-stone-600 shadow-xs dark:bg-stone-800 dark:text-stone-300">
                        {group.link}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                      {group.tip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDrillKatakanaGroup(group.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Drill this group
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {entries.map((entry) => (
                    <KanaFlipCard
                      key={entry.char}
                      entry={entry}
                      flipped={flippedChars.has(entry.char)}
                      onToggle={() => toggleCard(entry.char)}
                      fontClass={fontClass}
                      stat={kanaStats[entry.char]}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Dakuten / Combos preview & study grid */}
      {(activeSet === "dakuten" || activeSet === "combo") && (
        <section className="rounded-2xl border border-stone-200 bg-stone-100/60 p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900/50">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                {activeSet === "dakuten"
                  ? "Dakuten & Handakuten (25 voiced kana)"
                  : "Yōon Combos (33 palatalized sounds)"}
              </h3>
              <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                {activeSet === "dakuten"
                  ? dakutenUnlocked
                    ? "Unlocked! Study here or race them in Play mode."
                    : `Preview freely — unlock in Play mode by clearing Basic 46 Sprint or Daily Challenge at ≥90% accuracy (or toggle Unlock All in Stats). ${
                        currentAccuracy.basic !== null
                          ? `Current Basic 46 accuracy: ${currentAccuracy.basic.toFixed(1)}%`
                          : "Current Basic 46 accuracy: not attempted yet"
                      }${
                        bestAccuracy.basic !== null
                          ? ` · Best Sprint/Daily: ${bestAccuracy.basic.toFixed(1)}%`
                          : ""
                      }.`
                  : comboUnlocked
                    ? "Unlocked! Study here or race them in Play mode."
                    : `Preview freely — unlock in Play mode by clearing Dakuten Sprint or Daily Challenge at ≥90% accuracy (or toggle Unlock All in Stats). ${
                        currentAccuracy.dakuten !== null
                          ? `Current Dakuten accuracy: ${currentAccuracy.dakuten.toFixed(1)}%`
                          : "Current Dakuten accuracy: not attempted yet"
                      }${
                        bestAccuracy.dakuten !== null
                          ? ` · Best Sprint/Daily: ${bestAccuracy.dakuten.toFixed(1)}%`
                          : ""
                      }.`}
              </p>
            </div>
            {(activeSet === "dakuten" ? dakutenUnlocked : comboUnlocked) && (
              <button
                type="button"
                onClick={() => onDrillSet(activeSet)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Play className="h-3 w-3 fill-current" />
                Drill set
              </button>
            )}
          </div>

          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {visibleEntries.map((entry) => (
              <KanaFlipCard
                key={entry.char}
                entry={entry}
                flipped={flippedChars.has(entry.char)}
                onToggle={() => toggleCard(entry.char)}
                fontClass={fontClass}
                stat={kanaStats[entry.char]}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
