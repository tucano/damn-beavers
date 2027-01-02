# Damn Beavers

## Project memory

The user chose [Kittens Game](https://kittensgame.com/web/) as the design reference for Damn Beavers. Use it when discussing incremental progression, resource management and the pace of unlocks. Keep the beaver colony's own mechanics and theme. Treat specific mechanics from the reference as ideas until agreed.

Read [README.md](README.md) for playable features and [ROADMAP.md](ROADMAP.md) for proposed work. Keep both in English and distinguish implemented features from plans.
Edit generated guides in their adjacent `.md.in` templates and run `npm run docs:build`. Commit both templates and rendered Markdown.

## Working in this repository

- Check `git status -sb` before editing. Preserve existing local changes, including dependency updates.
- The development URL is <http://localhost:5173/damn-beavers/>. Check for an existing server before running `npm run dev`. Use a separate browser profile for gameplay tests because saves persist in local storage.
- Pushes to `main` deploy staging to `gh-pages-devel` and the `devel/` directory on `gh-pages`. Numeric version tags update the root of `gh-pages` while preserving `devel/`. Both branches contain generated output.
- Keep shared balance values in `src/config/game.ts`. Check units carefully. Use `TICKS_PER_DAY` for day conversions. Update the corresponding tests under `tests/` when changing stores or components.
- When changing time or resource logic, compare individual ticks with multi-day advances and check season boundaries. Keep the equivalence checks in `tests/simulation/simulateTicks.test.ts` passing.
- After any change, run the full unit test suite with `npm test -- --run` before committing or reporting completion. Use targeted tests while iterating, then rerun the full suite after the last edit to catch regressions across features.
- For code changes, run `npm run lint` and `npm run build`. For gameplay changes, also exercise the affected interactions in the browser.
- Run simulation commands (`npm run simulate*`) and end-to-end test suites only when the user explicitly requests them.
