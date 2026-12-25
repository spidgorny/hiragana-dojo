import { Award, Lock } from "lucide-react";
import { BADGE_DEFINITIONS } from "../../engine/badges";

interface BadgesPanelProps {
  earnedBadgeIds: readonly string[];
}

export function BadgesPanel({ earnedBadgeIds }: BadgesPanelProps) {
  const earnedSet = new Set(earnedBadgeIds);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-100">
          <Award className="h-5 w-5 text-amber-500" />
          Badges ({earnedSet.size} / {BADGE_DEFINITIONS.length})
        </h3>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGE_DEFINITIONS.map((badge) => {
          const earned = earnedSet.has(badge.id);
          return (
            <div
              key={badge.id}
              className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                earned
                  ? "border-amber-300 bg-amber-50/70 dark:border-amber-700/70 dark:bg-amber-950/30"
                  : "border-stone-200 bg-stone-50/70 opacity-65 dark:border-stone-800 dark:bg-stone-800/40"
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-xs dark:bg-stone-900">
                {earned ? badge.emoji : <Lock className="h-4 w-4 text-stone-400" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {badge.name}
                </p>
                <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                  {badge.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
