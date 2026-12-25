import type { KanaEntry } from "../../data/kana";
import type { KanaMasteryStat } from "../../engine/deck";
import type { AnswerSample } from "../../engine/session";
import { KpmSparkline } from "./KpmSparkline";
import { LatencyBarChart } from "./LatencyBarChart";
import { MasteryHeatmap } from "./MasteryHeatmap";

interface SpeedDockProps {
  samples: readonly AnswerSample[];
  heatmapEntries: readonly KanaEntry[];
  kanaStats: Record<string, KanaMasteryStat>;
  fontClass: string;
}

export function SpeedDock({
  samples,
  heatmapEntries,
  kanaStats,
  fontClass,
}: SpeedDockProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <LatencyBarChart samples={samples} />
        <KpmSparkline samples={samples} />
      </div>
      <MasteryHeatmap
        entries={heatmapEntries}
        kanaStats={kanaStats}
        fontClass={fontClass}
      />
    </div>
  );
}
