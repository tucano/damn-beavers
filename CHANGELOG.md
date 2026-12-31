# Damn Beavers release history

See the [roadmap](ROADMAP.md) for experiments and future work.

## 0.1.24 — progression regression tests

Cover offline choices, job changes, field protection and restoration of damaged project records in Vitest.

## 0.1.23 — Wood Era balance

Reduce the Workshop price from 30 to 25 wood and the cost per protected field from 10 to 2.5 mud. Compare direct expansion with Workshop-first openings in Chrome.

## 0.1.22 — returning to the colony

Offer a choice to simulate elapsed time or skip it. Resolve the decision once per absence and preserve paused and legacy saves.

## 0.1.21 — earthen banks

Assign Mud Diggers after building the Workshop. Spend mud to preserve summer yields on individual fields in winter.

## 0.1.20 — Workshop

Unlock Riverbank Projects with the first lodge. Invest 30 wood to double Wood Gnawer output. Reset All clears the upgrade.

## 0.1.19 — second lodge benchmarks

Compare three opening strategies through day 500, including the first four residents’ winter survival.

## 0.1.18 — first-year playtest

Replay the first 400 days with one batch conversion and two controlled arrivals in production Chrome.

## 0.1.17 — deployment smoke tests

Run four Chrome journeys against the freshly built bundle before publishing. Retain the report for seven days on failure.

## 0.1.16 — documentation

Separated release history from upcoming work and indexed the [browser suite](e2e/README.md) by project.

## Earlier releases

### Version 0.1.2 — simulation and saves

- [x] Run harvest, feeding, aging, wood production and arrivals in the same order for live ticks and day jumps. Record the actual arrival day for each beaver.
- [x] Compare jumps with individual ticks in winter, across spring and at the year boundary. Check berries, wood, health, ages and arrivals in [simulation tests](src/store/simulation.test.ts).
- [x] Batch changed stores about once per second during normal play. Flush pending changes when the page is hidden or unloaded. Test reloads, paused games, existing ages and legacy days-only saves in [storage tests](src/store/saveStorage.test.ts).
- [x] Reject non-finite resource and clock updates and keep mud, berries and wood nonnegative.
- [x] Show daily berry production, demand and net balance. Warn when the colony consumes more than it grows.
- [x] Raise winter yield to 50% and reduce starvation damage to 0.5 per tick. Verify that six fields feed two healthy beavers for a simulated year with no starting reserves.
- [x] Run Vitest alongside lint and build in [CI](.github/workflows/deploy.yml). Upgrade to ESLint 10 and check actual purchases in the Village Actions tests.

### Version 0.1.3 — save reliability

- [x] **Prevent stale writes across tabs.** Acquire an exclusive [Web Lock](src/store/saveSession.ts) before importing the game or hydrating stores. Secondary tabs explain how to retry after the owner closes. Flush pending changes on exit and reload cached pages before resuming. Browsers without Web Locks show a compatibility notice.
- [x] **Recover from damaged records.** [Validate](src/store/saveValidation.ts) JSON, rosters, jobs, building counts and logs. A null roster no longer blanks the page. Keep usable entries and unaffected stores, show a warning and offer the original damaged records for download during the session.
- [x] **Keep the last complete save when storage is full or access is denied.** [Save all stores together](src/store/saveStorage.ts) with a single localStorage write. Read legacy keys until the first successful commit. Block startup if reading fails. Retain pending changes after write failures, show a [warning and retry button](src/components/ui/SaveWarning.tsx) and request confirmation before leaving with unsaved changes.
- [x] Cover [session ownership](src/store/saveSession.test.ts) and [malformed saves](src/store/saveStorage.test.ts) in Vitest. Verify the last pending change, pause state, transfer between two tabs, damaged data, a full storage quota and a denied storage getter in [isolated Chrome](e2e/regression/saves.spec.ts).

### Version 0.1.4 — Job Board and development clock

- [x] **Job Board on narrow screens.** The [job controls](src/components/ui/JobBoard.tsx) wrap as two groups and have explicit action and job names. Check containment, tab order and keyboard activation at 320, 390, 768, 900 and 1280 px in the [Job Board test](e2e/dev/job-board.spec.ts).
- [x] **100× development speed.** [The clock](src/hooks/useGameTime.ts) batches elapsed foreground ticks every 20 ms, up to 250 ticks per callback. It discards excess time after long stalls and excludes paused and hidden time at accelerated speed. Normal speed and offline behavior are unchanged. [Clock tests](src/hooks/useGameTime.test.ts) cover delayed callbacks and speed changes. [Simulation tests](src/store/simulation.test.ts) compare batches with individual ticks at all four season transitions.

### Version 0.1.5 — purchase consistency

- [x] Share [building prices](src/utils/buildingCosts.ts) between buttons and stores. Define the manual exchange rate and derive the year length from season lengths in [game config](src/config/game.ts). Check funds at the moment of conversion. Flag balances that round up to a whole unit and test fractional purchase thresholds.
- [x] Run a [production browser check](e2e/regression/colony.spec.ts) covering purchases, assignment, pause, reload and absence of Dev Controls.
- [x] Verify that individual ticks and day jumps agree when partial rations kill a worker and a replacement arrives in the same tick.

### Version 0.1.6 — first actions and colony feedback

- [x] Put Village Actions first on mobile and use two columns on tablets. In a 390 × 800 Chrome preview the top of Gather Berries moved from 1,164 px to 235 px. [Check visibility](e2e/regression/village-actions.spec.ts) at 320, 390, 768 and 1280 px.
- [x] Show the seasonal daily yield and housing capacity before purchase, improve contrast for costs and rates, and show each beaver’s job. Distinguish declining reserves from an imminent missed ration using the next tick’s harvest.

### Version 0.1.7 — development resets and maintenance

- [x] Separate and confirm both [development resets](src/components/ui/DevControls.tsx). Reset Time keeps the colony, pause state and speed, moves existing birthdays to elapsed day zero and preserves age. Reset All starts a fresh colony at 1×. Label the housing bypass on **+ Beaver**.
- [x] Test cancellation, preserved and cleared state, birthdays and the housing bypass in [Vitest](src/components/ui/DevControls.test.tsx). Exercise confirmation and reload in [Chrome](e2e/dev/speed-and-reset.spec.ts).
- [x] Update [development](DEV.md) and [deployment](INSTALL.md) instructions. Identify [historical notes](NOTES.md) and [reference mechanics](GAMEPLAY.md). Skip the duplicate predeploy build in [CI](.github/workflows/deploy.yml) while retaining the manual build hook.

### Version 0.1.8 — brand assets

- [x] Replace the Vite icon with a [beaver SVG](public/favicon.svg) and use the game name as the page title.
- [x] Keep the [original transparent PNG](assets/damn-beavers-logo.png) outside the production build. Serve one WebP logo per display density (9.4, 22.9 or 37.8 kB instead of 1.27 MB) without changing the displayed header dimensions.
- [x] Check [logo markup](src/pages/Home.test.tsx) and [browser asset loading](e2e/regression/brand.spec.ts) on development and production URLs at 1×, 2× and 3×.

### Version 0.1.9 — early progression

- [x] Show the [Job Board](src/pages/Home.tsx) as soon as the first lodge is built, even before a beaver arrives. Use the existing lodge count so saved colonies unlock immediately. Reset Time preserves the board and Reset All hides it.
- [x] Remove mud from the header, statistics and development buttons. Preserve existing mud balances in local saves.
- [x] Test the unlock, first assignment, reload and hidden legacy balances in the [production browser check](e2e/regression/colony.spec.ts). Verify that adding development beavers bypasses housing capacity but does not unlock jobs in the [development check](e2e/dev/job-board.spec.ts).

### Version 0.1.10 — wood economy

- [x] Add **Convert surplus** to [Village Actions](src/components/ui/VillageActions.tsx). Show the cost, yield and reserve. Convert whole units at 100 berries per wood and leave any remainder. Keep single conversions available.
- [x] Protect [ten days](src/config/game.ts) of food for the larger of housing capacity and population, with a minimum of two beavers. [Recheck the batch](src/store/woodConversion.ts) at click time. The first lodge can now be funded with one click at 5,170 berries.
- [x] Check fractional balances, stale previews, repeat clicks, full lodges without harvests and elapsed ticks versus day jumps in [regression tests](src/store/woodConversion.test.ts). Ignore floating-point noise when checking the final ration. Verify conversion, construction and reload in the [browser](e2e/regression/colony.spec.ts).

### Version 0.1.11 — shared rations and hunger

- [x] [Calculate one meal](src/utils/berryYield.ts) for the population present after harvest, before deaths or arrivals. Distribute shortages equally across workers and unemployed beavers. Keep surplus berries and scale the maximum damage of 0.5 per tick by the missing fraction.
- [x] Show the predicted ration percentage and health loss in Statistics. Round health only for display. Existing saves retain fractional health.
- [x] Verify roster order, partial rations, simultaneous deaths, new arrivals, reserve exhaustion and tick versus jump equivalence in the [simulation tests](src/store/simulation.test.ts) and [reserve tests](src/store/woodConversion.test.ts). Check the last winter day, reload and first spring day in [Chrome](e2e/regression/hunger.spec.ts).

### Version 0.1.12 — health recovery

- [x] Restore [0.05 health per full ration](src/config/game.ts), up to 100. Use the same [meal calculation](src/utils/berryYield.ts) for workers and unemployed beavers, with no additional food cost. Partial meals still cause damage.
- [x] Show the upcoming recovery in [Statistics](src/components/ui/Statistics.tsx) while any beaver is injured and the next meal is complete. Reserves can support recovery during a daily deficit.
- [x] Compare live ticks and day jumps across winter shortages and spring recovery in [simulation tests](src/store/simulation.test.ts). Check the cap, interrupted recovery and fractional health through pause and reload in [Chrome](e2e/regression/hunger.spec.ts).

### Versions 0.1.13–0.1.15 — browser coverage

- [x] **0.1.13** Document [five player journeys](docs/journeys/README.md) and run them against the production preview.
- [x] **0.1.14** Check logo selection, hunger and Village Actions in production and development.
- [x] **0.1.15** Move the remaining colony, save, keyboard, clock and reset checks into Playwright. Attach the Village Actions screenshot to the report and retire the standalone scripts.
