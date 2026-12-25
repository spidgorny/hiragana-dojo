import { KANA_BY_CHAR, type KanaConfusable } from "../../data/kana";
import { useI18n } from "../../i18n/context";

interface ConfusableStripProps {
  confusables: readonly KanaConfusable[];
  fontClass: string;
}

export function ConfusableStrip({
  confusables,
  fontClass,
}: ConfusableStripProps) {
  const { t } = useI18n();
  if (confusables.length === 0) return null;

  return (
    <div className="mt-3 border-t border-stone-200 pt-2.5 text-left dark:border-stone-700">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
        {t.dontConfuseWith}
      </p>
      <ul className="mt-1.5 space-y-1.5">
        {confusables.map((item) => {
          const target = KANA_BY_CHAR.get(item.char);
          return (
            <li
              key={item.char}
              className="flex items-start gap-2 rounded-lg bg-amber-50/80 px-2 py-1.5 text-xs dark:bg-amber-950/30"
            >
              <span
                lang="ja"
                className={`${fontClass} shrink-0 text-lg leading-none font-semibold text-stone-900 dark:text-stone-100`}
              >
                {item.char}
              </span>
              <span className="min-w-0 leading-snug text-stone-700 dark:text-stone-300">
                {target && (
                  <strong className="mr-1 font-mono text-[11px] text-amber-800 dark:text-amber-300">
                    ({target.romaji})
                  </strong>
                )}
                {item.diff}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
