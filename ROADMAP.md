# Damn Beavers roadmap

The Wood Era is playable. The next milestone is a reliable first year for a new colony. See the [README](README.md) for the current rules and development commands.

## 1. Wood Era — playable today

- [x] Gather berries, grow seasonal crops and convert berries into wood.
- [x] Build lodges, attract beavers and assign Wood Gnawers.
- [x] Simulate food consumption, starvation, aging and four seasons.
- [x] Show colony statistics, individual beavers, jobs, village actions and an activity log.
- [x] Save locally, restore on reload and pause the clock.

## 2. Next milestone — a reliable first year

### Make time advancement consistent

- [ ] Add a regression test comparing ten individual ticks with `increaseDays(1)`. Start in winter with six fields, one healthy beaver, zero berries and no lodges. Load the beaver store before the field store as in the app.
- [ ] Process production and consumption in a defined order for each tick. The two stores currently process the entire interval independently. In the case above, ten ticks leave 97.5 health and 1.80 berries, while the jump leaves 75 health and 9.45 berries.
- [ ] Check that both paths agree on food, health, age, wood and arrivals across a season change and a year boundary. Control randomness in the tests. The UI currently advances one tick at a time. Resolve this before adding offline progress.

### Protect the playable build

- [ ] Add `npm test -- --run` to [CI](.github/workflows/deploy.yml) before deployment. Address React `act(...)` warnings in the Village Actions tests with the committed dependencies.
- [ ] Automate a browser check for gathering, building, assigning workers, pausing and reloading. Verify that production builds hide Dev Controls.
- [ ] Test loading older saves, including the days-to-ticks migration and existing beaver ages.

### Help players survive winter

- [ ] Display berry production, consumption and net change per day. Warn players when reserves are falling.
- [ ] Play through a year without Dev Controls. Record time to first field, lodge and worker, then tune costs and seasonal rates.
- [ ] Decide what mud builds and how players collect it before adding a second job.

## 3. Engineering Era — planned

- [ ] Introduce storage limits, upgrades, Science and a research tree.
- [ ] Prototype seasonal events such as Spring Flood and Dry Season with visible effects and durations.
- [ ] Connect narrative milestones to construction and research unlocks.

## 4. Industrial Era — longer-term ideas

- [ ] Build dams and turbines for Hydro Power and use it to automate sawmills.
- [ ] Explore river trade with neighboring colonies and a dashboard for production and trade routes.
- [ ] Evaluate environmental consequences and prestige bonuses once the economy supports repeat play.
