import { computeRollingKpmSeries, type AnswerSample } from "../../engine/session";
import { useI18n } from "../../i18n/context";

interface KpmSparklineProps {
  samples: readonly AnswerSample[];
  windowSize?: number;
  unit?: "KPM" | "WPM";
}

export function KpmSparkline({
  samples,
  windowSize = 5,
  unit = "KPM",
}: KpmSparklineProps) {
  const { t } = useI18n();
  const series = computeRollingKpmSeries(samples, windowSize);
  const currentKpm = series.length > 0 ? series[series.length - 1] : 0;
  const peakKpm = series.length > 0 ? Math.max(...series) : 0;

  const width = 460;
  const height = 110;
  const padX = 6;
  const padY = 12;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;
  const maxVal = Math.max(60, peakKpm * 1.15);

  const points = series.map((val, i) => {
    const x =
      series.length === 1
        ? width / 2
        : padX + (i / (series.length - 1)) * usableW;
    const y = padY + usableH - (val / maxVal) * usableH;
    return { x, y, val };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : "";

  const lastPoint = points[points.length - 1];

  return (
    <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-stone-300">
            {unit === "WPM" ? t.wpmTitle : t.kpmTitle}
          </h3>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            {windowSize} · {t.kpmMovingAvg}{" "}
            <strong className="font-mono text-stone-700 dark:text-stone-200">
              {peakKpm.toFixed(1)}
            </strong>{" "}
            {unit}
          </p>
        </div>
        <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-mono text-sm font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          {currentKpm.toFixed(1)} {unit}
        </span>
      </div>

      {series.length < 2 ? (
        <div className="flex h-[110px] items-center justify-center rounded-xl bg-stone-50 text-xs text-stone-400 dark:bg-stone-800/40 dark:text-stone-500">
          {unit === "WPM" ? t.wpmEmpty : t.kpmEmpty}
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[110px] w-full"
          role="img"
          aria-label="Rolling kana per minute speed curve"
        >
          <defs>
            <linearGradient id="kpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(16 185 129)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="rgb(16 185 129)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#kpmAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="rgb(16 185 129)"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {lastPoint && (
            <circle
              cx={lastPoint.x}
              cy={lastPoint.y}
              r={4}
              className="fill-emerald-600 stroke-white dark:stroke-stone-900"
              strokeWidth={2}
            />
          )}
        </svg>
      )}
    </div>
  );
}
