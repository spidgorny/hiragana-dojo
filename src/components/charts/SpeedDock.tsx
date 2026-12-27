import type { KanaEntry } from "../../data/kana";
import type { PracticeWord, WordPaceProfile } from "../../data/words";
import type { KanaMasteryStat } from "../../engine/deck";
import type { AnswerSample } from "../../engine/session";
import { KpmSparkline } from "./KpmSparkline";
import { LatencyBarChart } from "./LatencyBarChart";
import { MasteryHeatmap } from "./MasteryHeatmap";
import { WordMasteryHeatmap } from "./WordMasteryHeatmap";

interface SpeedDockProps {
  samples: readonly AnswerSample[];
  heatmapEntries: readonly KanaEntry[];
  kanaStats: Record<string, KanaMasteryStat>;
  fontClass: string;
  paceUnit?: "KPM" | "WPM";
  wordHeatmap?: {
    words: readonly PracticeWord[];
    wordStats: Record<string, KanaMasteryStat>;
    paceProfile: WordPaceProfile;
    masked?: boolean;
  };
}

export function SpeedDock({
  samples,
  heatmapEntries,
  kanaStats,
  fontClass,
  paceUnit = "KPM",
  wordHeatmap,
}: SpeedDockProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <LatencyBarChart
          samples={samples}
          wordPaceProfile={wordHeatmap?.paceProfile}
        />
        <KpmSparkline samples={samples} unit={paceUnit} />
      </div>
      {wordHeatmap ? (
        <WordMasteryHeatmap
          words={wordHeatmap.words}
          wordStats={wordHeatmap.wordStats}
          paceProfile={wordHeatmap.paceProfile}
          fontClass={fontClass}
          masked={wordHeatmap.masked}
        />
      ) : (
        <MasteryHeatmap
          entries={heatmapEntries}
          kanaStats={kanaStats}
          fontClass={fontClass}
        />
      )}
    </div>
  );
}
