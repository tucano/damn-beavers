# Damn Beavers roadmap

Version 0.1.2 focuses on consistent simulation, save reliability and winter survival. See the [README](README.md) for the current rules and development commands.

## 1. Wood Era — playable today

- [x] Gather berries, grow seasonal crops and convert berries into wood.
- [x] Build lodges, attract beavers and assign Wood Gnawers.
- [x] Simulate food consumption, starvation, aging and four seasons.
- [x] Show colony statistics, individual beavers, jobs, village actions and an activity log.
- [x] Save locally, restore on reload and pause the clock.

## 2. Version 0.1.2 — simulation and saves

- [x] Run harvest, feeding, aging, wood production and arrivals in the same order for live ticks and day jumps. Record the actual arrival day for each beaver.
- [x] Compare jumps with individual ticks in winter, across spring and at the year boundary. Check berries, wood, health, ages and arrivals in [simulation tests](src/store/simulation.test.ts).
- [x] Save changed stores together at most once per second during normal play. Flush pending changes when the page is hidden or unloaded. Test reloads, paused games, existing ages and legacy days-only saves in [storage tests](src/store/saveStorage.test.ts).
- [x] Reject non-finite resource and clock updates and keep mud, berries and wood nonnegative.
- [x] Show daily berry production, demand and net balance. Warn when the colony consumes more than it grows.
- [x] Raise winter yield to 50% and reduce starvation damage to 0.5 per tick. Verify that six fields feed two healthy beavers for a simulated year with no starting reserves.
- [x] Run Vitest alongside lint and build in [CI](.github/workflows/deploy.yml). Upgrade to ESLint 10 and check actual purchases in the Village Actions tests.

### Next — playtesting and progression

- [ ] Play through a full year from an empty save without Dev Controls. Record time to first field, lodge and worker, then tune costs and seasonal rates.
- [ ] Automate the production browser check for gathering, building, assigning workers, pausing, reloading and hiding Dev Controls.
- [ ] Decide what mud builds and how players collect it before adding a second job.
- [ ] Define how much time can pass offline and measure the cost of long simulations before enabling offline progress.

## 3. Engineering Era — planned

- [ ] Introduce storage limits, upgrades, Science and a research tree.
- [ ] Prototype seasonal events such as Spring Flood and Dry Season with visible effects and durations.
- [ ] Connect narrative milestones to construction and research unlocks.

## 4. Industrial Era — longer-term ideas

- [ ] Build dams and turbines for Hydro Power and use it to automate sawmills.
- [ ] Explore river trade with neighboring colonies and a dashboard for production and trade routes.
- [ ] Evaluate environmental consequences and prestige bonuses once the economy supports repeat play.
