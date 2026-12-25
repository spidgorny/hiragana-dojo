import { useState } from "react";
import type { AnswerSample } from "../../engine/session";
import { useI18n } from "../../i18n/context";

interface LatencyBarChartProps {
  samples: readonly AnswerSample[];
  maxBars?: number;
}

export function LatencyBarChart({
  samples,
  maxBars = 48,
}: LatencyBarChartProps) {
  const { t } = useI18n();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const visible = samples.slice(-maxBars);

  const maxMs = Math.max(
    1800,
    ...visible.map((s) => Math.min(s.ms, 5000)),
  );
  const hovered = hoveredIdx !== null ? visible[hoveredIdx] : null;

  const width = 460;
  const height = 110;
  const padBottom = 8;
  const usableH = height - padBottom - 8;
  const slotW = visible.length > 0 ? width / Math.max(visible.length, 16) : 10;
  const barW = Math.max(3, slotW - 2);

  return (
    <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-stone-300">
            {t.latencyTitle}
          </h3>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            {hovered
              ? `${hovered.char} (${hovered.romaji}) — ${hovered.ms}ms${hovered.hadMistake ? ` · ${t.missTag}` : ""}`
              : t.latencyLegend}
          </p>
        </div>
        <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
          {samples.length} {t.answersSuffix}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="flex h-[110px] items-center justify-center rounded-xl bg-stone-50 text-xs text-stone-400 dark:bg-stone-800/40 dark:text-stone-500">
          {t.latencyEmpty}
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[110px] w-full"
          role="img"
          aria-label="Response latency bar chart per answered character"
        >
          {/* Reference line at 900ms */}
          <line
            x1={0}
            x2={width}
            y1={height - padBottom - (900 / maxMs) * usableH}
            y2={height - padBottom - (900 / maxMs) * usableH}
            stroke="currentColor"
            strokeDasharray="4 4"
            className="text-emerald-500/40"
            strokeWidth={1}
          />
          {visible.map((sample, i) => {
            const clamped = Math.min(sample.ms, 5000);
            const h = Math.max(4, (clamped / maxMs) * usableH);
            const x = i * slotW;
            const y = height - padBottom - h;
            const colorClass =
              sample.hadMistake || sample.ms > 1800
                ? "fill-rose-500"
                : sample.ms < 900
                  ? "fill-emerald-500"
                  : "fill-amber-500";
            return (
              <rect
                key={`${sample.char}-${sample.elapsedAtFinishMs}-${i}`}
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={2}
                tabIndex={0}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(i)}
                onBlur={() => setHoveredIdx(null)}
                className={`${colorClass} cursor-pointer opacity-90 transition-opacity hover:opacity-100 focus:opacity-100 focus:outline-none`}
              >
                <title>
                  {sample.char} ({sample.romaji}) — {sample.ms}ms
                  {sample.hadMistake ? " (mistake)" : ""}
                </title>
              </rect>
            );
          })}
        </svg>
      )}
    </div>
  );
}
