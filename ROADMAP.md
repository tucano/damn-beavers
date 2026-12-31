# Damn Beavers roadmap

Version 0.1.15 consolidates browser checks in [Playwright](e2e/README.md). Gameplay is unchanged. See the [README](README.md) for the current rules and development commands.

## 1. Wood Era — playable today

- [x] Gather berries, grow seasonal crops and convert berries into wood.
- [x] Build lodges, attract beavers and assign Wood Gnawers.
- [x] Simulate food consumption, starvation, aging and four seasons.
- [x] Show colony statistics, individual beavers, jobs, village actions and an activity log.
- [x] Save locally, restore on reload and pause the clock.

## 2. Version 0.1.2 — simulation and saves

- [x] Run harvest, feeding, aging, wood production and arrivals in the same order for live ticks and day jumps. Record the actual arrival day for each beaver.
- [x] Compare jumps with individual ticks in winter, across spring and at the year boundary. Check berries, wood, health, ages and arrivals in [simulation tests](src/store/simulation.test.ts).
- [x] Batch changed stores about once per second during normal play. Flush pending changes when the page is hidden or unloaded. Test reloads, paused games, existing ages and legacy days-only saves in [storage tests](src/store/saveStorage.test.ts).
- [x] Reject non-finite resource and clock updates and keep mud, berries and wood nonnegative.
- [x] Show daily berry production, demand and net balance. Warn when the colony consumes more than it grows.
- [x] Raise winter yield to 50% and reduce starvation damage to 0.5 per tick. Verify that six fields feed two healthy beavers for a simulated year with no starting reserves.
- [x] Run Vitest alongside lint and build in [CI](.github/workflows/deploy.yml). Upgrade to ESLint 10 and check actual purchases in the Village Actions tests.

### Audit of 0.1.2

The next gameplay priority is making the first meaningful decision easier to reach. The current [simulation](src/store/simulation.ts) gives live play and day jumps a common implementation. Keep that property as the economy changes.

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

### First-year playtest before batch conversion

A fresh production build ran for 400 game days in isolated Chrome with a controlled browser clock and no Dev Controls. Ten immediate clicks bought the first field at day zero. The script bought at most one field per day up to 20, then converted at most once per day until the first lodge, assigned available workers daily through day 149 and made no further purchases.

| Elapsed days | One observed run |
| ---: | --- |
| 100 | 20 fields, 46 wood, no beavers |
| 105 | First lodge purchased |
| 106 | First worker assigned (arrival time varies) |
| 400 | Two healthy workers, 104.50 wood and 38,791.10 berries. Pause and reload preserved the colony. |

This measures the economy under one strategy. Human click times and comprehension still need testing. Six fields cover winter demand for two, but twenty fields help pay for housing. Once the lodge fills, those fields produce a winter surplus of 46 berries per day. In spring the surplus reaches 172 per day, enough for 1.72 wood through manual conversion versus 0.36 from both workers. Batch conversion now makes that surplus easier to spend. Leaving a beaver idle saves no food.

### What Kittens Game changes about the pacing

Comparison with the public JavaScript of [Kittens Game](https://kittensgame.com/web/) ([web version 1.6.1.12](https://kittensgame.com/web/version.json), [revision 183](https://kittensgame.com/web/build.version.json)). These are base values before bonuses or weather. The links track the live release.

| Mechanic | Kittens Game | Damn Beavers |
| --- | --- | --- |
| [Clock](https://kittensgame.com/web/game.js) and [seasons](https://kittensgame.com/web/js/calendar.js) | 5 ticks/s, 10 ticks/day, spring first, winter yield 25% | 10 ticks/s, 10 ticks/day, winter first, winter yield 50% |
| [Fields and housing](https://kittensgame.com/web/js/buildings.js) | Field costs 10 and grows by ×1.12, producing 0.125 per tick before seasonal effects. A hut costs 5 wood and grows by ×2.5. | Same starting field cost and ratio, 0.63 per tick. Lodge costs 50 wood and grows by ×1.75, matching the reference’s storage barn pricing. Both huts and lodges add two places. |
| [Population and work](https://kittensgame.com/web/js/village.js) | Arrival progress accumulates at 0.01 per tick. Base food demand is 0.85 and wood output is 0.018 per worker per tick. | One random arrival roll per tick with room. Same base demand and worker output per tick, twice the nominal rate per second. |
| [Unlocks](https://kittensgame.com/web/js/science.js) | Early buildings appear at resource thresholds. Housing opens village management. A library enables scholars and research. Calendar leads to Agriculture, opening farming and storage. | All five village actions are visible initially. The first lodge reveals jobs. Wood Gnawer is the only assignment. |

The reference gives wood several competing uses early. Matching isolated numbers misses that relationship. At the base exchange rate, the first home costs five wood there and fifty here. Batch conversion reduces clicks while keeping the resource cost unchanged.

### Next experiments — decisions still open

- [ ] **First session.** Measure time to first field, lodge and assignment with new players. Check whether they notice the Job Board after building a lodge.
- [ ] **Wood economy.** Measure clicks, days to the second lodge and winter losses with the new batch button for lean and field-heavy starts. Evaluate the reserve duration and first lodge price separately.
- [ ] **Arrivals during shortages.** Evaluate whether hungry colonies should keep attracting replacements. Arrivals currently depend on free housing regardless of food supply.
- [ ] **Next use for labor.** Define a purpose for mud before adding a gathering job. Test a riverbank project that competes with lodge expansion for wood and workers. Treat it as a design option.
- [ ] **Offline progress.** Benchmark long jumps before choosing a limit. The current loop visits every beaver on every tick. Compare bounded catch-up with the reference’s [elapsed-time handling](https://kittensgame.com/web/js/time.js) and verify that pausing never accrues time.

## 3. Engineering Era — planned

- [ ] Introduce storage limits, upgrades, Science and a research tree.
- [ ] Prototype seasonal events such as Spring Flood and Dry Season with visible effects and durations.
- [ ] Connect narrative milestones to construction and research unlocks.

## 4. Industrial Era — longer-term ideas

- [ ] Build dams and turbines for Hydro Power and use it to automate sawmills.
- [ ] Explore river trade with neighboring colonies and a dashboard for production and trade routes.
- [ ] Evaluate environmental consequences and prestige bonuses once the economy supports repeat play.
