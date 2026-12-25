# Hiragana Dojo

Visual hiragana speed trainer built with React 19, TypeScript, Vite, Tailwind CSS v4, and Vitest.

- **Learn by looks:** all 46 basic hiragana grouped into 12 visual lookalike families with flip cards, original mnemonics, side-by-side confusable differences, and a Print (`Noto Sans JP`) / Handwriting (`Klee One`) font toggle.
- **Race to finish all 46:** instant auto-advance romaji typing (forgiving aliases like `shi`/`si`, `tsu`/`tu`, `wo`/`o`, instant `n` for ん), IME detection, and 5 modes: **46 Sprint**, **Mastery** (Leitner adaptive), **Lookalike Drill**, **60s Blitz**, and **Daily Challenge** (seeded per day).
- **Live speed charts:** per-answer latency bars, rolling KPM sparkline, 46-tile mastery heatmap, and a native `<dialog>` post-run results screen with 1-click **Drill Slowest 5**.
- **Gamification & leaderboard:** Dojo belt ranks, XP & combos, daily streak, badges, progressive unlocks for **Dakuten (25)** and **Combos (33)**, PB ghost racing, and a local top-10 leaderboard behind an async `ScoreStore` interface.

## Development

```bash
pnpm install
pnpm run dev        # local dev server
pnpm run typecheck  # strict TypeScript check
pnpm run test       # Vitest unit tests
pnpm run build      # production build to dist/
```

## Deploy to GitHub Pages

1. Push this repo to GitHub with default branch `main`.
2. Go to **Settings → Pages → Build and deployment → Source** and pick **GitHub Actions**.
3. Every push to `main` runs typecheck + tests, builds with `VITE_BASE_PATH="/<repo-name>/"`, and publishes `dist/` automatically via `.github/workflows/deploy.yml`.
