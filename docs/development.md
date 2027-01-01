# Developing Damn Beavers

Follow the [local setup](../README.md#run-locally) for a fresh checkout. For an existing checkout, check [port 5173](http://localhost:5173/damn-beavers/) before starting another Vite server. Keep the `/damn-beavers/` base path.

## Testing a colony

Use a separate browser profile. Saves persist across reloads, and only one tab per origin can own the colony. A different path on the same origin still shares storage.

The Debug Panel is available in development builds, in a full-width row directly below the header. Game Constants opens a collapsible table with its own scroll area. Its controls write to the same local save as ordinary actions. Statistics is embedded above the developer controls. Action discoveries are stored in the colony snapshot. Reset All clears them and restores the expanded panel layout.

| Control | Effect |
| --- | --- |
| + Beaver | Adds an unemployed beaver even without housing. The beaver still consumes food. |
| Resource buttons | Add the displayed amounts immediately, even while paused. |
| 100x Speed / 1x Speed | Switches the clock speed. Accelerated play excludes hidden time and caps delayed batches. |
| Reset Time | After confirmation, returns to Year 1, Winter, Day 1. Keeps the roster, ages, jobs, health, buildings, balances, speed and pause state. Sets existing birthdays to elapsed day zero and adds a log entry. |
| Reset All | After confirmation, clears the colony and old log, creates the initial log entries and starts the clock at normal speed. |

## Storybook

Run `npm run storybook` and open [Storybook on port 6006](http://localhost:6006/). Run
`npm run build-storybook` to build the static catalog into `storybook-static/`.
GitHub Actions attaches that directory as the `storybook` artifact. Serve the
extracted directory over HTTP to browse it.

Add a `*.stories.tsx` file next to each new UI component. Use story args for props
and `parameters.colony` for game state. The [shared scenarios](../src/storybook/scenarios.ts)
cover a new colony, the first lodge, workshop, survey, research and the second winter.
Stories reset the game stores on navigation and keep game storage disabled. Use
the toolbar to switch between English and Italian. The Home catalog includes a
mobile viewport and an offline return you can interact with.

### Colony visuals

Run `npm run sprites` to open the full scene in Storybook. If Storybook is already
running, select [Colony Visuals](http://localhost:6006/?path=/story/colony-visuals--full-scene)
in the existing server.

Use the **Beaver Sprites**, **Seasonal Backdrops** and **River Effects** stories to
inspect a single layer. In **Controls**, choose a season, set the beaver population
from 0 to 60, pause or resume animation and toggle each layer. The previews use
the game's assets and renderers with a fixed game date and no colony save.

## Checks before a commit

```bash
npm test -- --run
npm run lint
npm run build
npm run build-storybook
```

Use `npm test` for watch mode. When changing simulation logic, compare individual ticks with day jumps and check all four season boundaries in [simulation tests](../src/store/simulation.test.ts).

Run `npm run coverage` to check the 90% project-wide thresholds for statements, branches, functions and lines. View `coverage/index.html` or use `coverage/lcov.info`.

### Reviewing balance changes

Compare [simulations](simulations.md) with the [Chrome baseline](balance.md). When implementing a trial, put shared values in [game configuration](../src/config/game.ts). Calculate exponential prices from the unrounded base and count owned. Check the displayed price and actual deduction just below and exactly at the threshold, then reload. Use the same harvest calculation for forecasts and meals.

Compare a single tick, a day jump and offline catch-up across elapsed days 100, 200, 300 and 400. Include one colony with stored food and one with no reserves. Check deaths by original resident, since arrivals can mask losses. Record deliberate changes to expected economy milestones before updating the player guide.

### Browser regression checks

Run `npm run test:e2e` for gameplay changes. The [Playwright guide](browser-tests.md) covers setup, project selection and reports. Use the [player journeys](journeys/README.md) for human playtests.

## Code map

- [Home](../src/pages/Home/Home.tsx) assembles the React dashboard from [feature modules](../src/features) and [shared components](../src/components) styled with Tailwind CSS and Lucide icons.
- [useGameTime](../src/hooks/useGameTime.ts) advances the [clock](../src/store/useTimeStore.ts) every 100 ms at normal speed. The dashboard waits for the [offline decision](../src/features/saves/components/OfflineReturn/OfflineReturn.tsx) before starting the clock.
- [Zustand stores](../src/store) share a [storage adapter](../src/store/saveStorage.ts). It reads legacy keys until the first successful snapshot and then uses `damn-beavers:save:v1`. The [simulation](../src/store/simulation.ts) processes each tick in order, from harvest through feeding and aging to wood and mud production and new arrivals. Live ticks and day jumps use the same code.
- [Game constants](../src/config/game.ts) define timing, rates and building costs. [Building costs](../src/utils/buildingCosts.ts) are shared by the action buttons and the stores. [Calendar helpers](../src/utils/gameTimeHelper.ts) map elapsed days to years and seasons.

## Offline simulation benchmark

Run `npx vitest bench --run src/store/simulation.bench.ts`. On the development machine a well-fed colony of 4 took 0.48 ms on average for 400 days. With 100 residents the same jump took 3.38 ms and 4,000 days took 34.13 ms. These timings cover simulation only. The one-year limit bounds the work and spans every season.
