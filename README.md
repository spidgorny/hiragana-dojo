# Hiragana Dojo

Visual hiragana & katakana speed trainer built with React 19, TypeScript, Vite, Tailwind CSS v4, and Vitest.

**Live app:** https://spidgorny.github.io/hiragana-dojo/

- **Learn by looks:** all 46 basic hiragana (12 families) and 46 basic katakana (11 families) grouped by visual lookalikes with flip cards, original mnemonics, side-by-side confusable differences, and a Print (`Noto Sans JP`) / Handwriting (`Klee One`) font toggle.
- **Race to finish all 46:** compact inline romaji typing with instant auto-advance, forgiving aliases (`shi`/`si`, `tsu`/`tu`, `wo`/`o`, instant `n` for ん), Backspace editing, IME detection, and 6 modes: **46 Sprint**, **Mastery** (Leitner adaptive), **Lookalike Drill**, **60s Blitz**, **Daily Challenge**, and **Sentences**.
- **Progressive sentences:** 90 handcrafted sentences (30 pure hiragana → 30 mixed with katakana → 30 longer conversational phrases) typed word by word, with completed sentences scrolling up above the active one alongside their romaji and translation.
- **Live speed charts:** per-answer latency bars, rolling KPM sparkline, 46-tile mastery heatmaps, and a native `<dialog>` post-run results screen with 1-click **Drill Slowest 5**.
- **Gamification & i18n:** Dojo belt ranks, XP & combos, daily streak, badges, progressive unlocks for **Dakuten (25)** and **Combos (33)**, PB ghost racing, local top-10 leaderboard, and **English / Russian** UI with browser auto-detection.

## Screenshots

### Learn by Visual Lookalikes
![Learn mode showing Basic 46 visual lookalike families with flipped mnemonic and confusable twin cards](docs/screenshots/learn-lookalikes.png)

### 46 Sprint & Live Speed Charts
![Play mode during a 46 Sprint showing PB ghost pace, compact inline romaji cursor, latency bars, and rolling KPM sparkline](docs/screenshots/play-sprint.png)

### Progressive Sentences Mode
![Sentences mode showing a completed sentence scrolled up with romaji and translation while typing the next sentence word by word](docs/screenshots/play-sentences.png)

### Stats & Mastery Heatmap
![Stats view showing Dojo Rank, daily streak, accuracy metrics, and the 46-tile mastery heatmap with character detail inspector](docs/screenshots/stats-mastery.png)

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
