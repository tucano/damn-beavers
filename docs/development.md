<!-- Generated from development.md.in by npm run docs:build. Edit the template. -->

# Development

[Run locally](../README.md#run-locally) · [Balance and simulations](balance.md) · [All npm scripts](../package.json)

## Runtime settings

All builds share [game.ts](../src/config/game.ts). [runtime.ts](../src/config/runtime.ts) defines the browser settings and [environment.ts](../src/config/environment.ts) selects them by Vite mode.

| Mode | Storage prefix | Debug Panel and Git commit |
| --- | --- | --- |
| Development | `damn-beavers-local` | Yes |
| Staging | `damn-beavers-devel` | Yes |
| Production | `damn-beavers` | No |

Use a separate browser profile for playtests. Tabs on the same origin and prefix share a save, tab lock, language and panel preferences. On `http://localhost:5173`, development reads the previous local colony if the new save is missing. The first successful save writes a separate copy and leaves the original intact. Local language and layout preferences start fresh. Production and staging retain their existing keys.

The **Debug Panel** changes the active save even while paused. Add one resident, 1,000 berries or 10 wood, or switch to 100× speed. Resource limits still apply. **Reset Time** keeps the colony. **Reset All** erases it.

The browser batches save writes for up to 1,000 ms under normal scheduling. Live and restored activity logs retain the latest 50 entries. Accelerated play uses `BATCH_INTERVAL_MS` and `MAX_TICKS_PER_BATCH` to bound work after a stall.

## Game configuration

Edit `DEFAULT_GAME_SETTINGS` in [game.ts](../src/config/game.ts) to change the shared defaults. `createGameConfig()` accepts partial overrides and returns a frozen configuration. Existing named constants read from `DEFAULT_GAME_CONFIG`, which also supplies the Debug Panel's values and the [generated constants table](constants.md).

```ts
const config = createGameConfig({ WINTER_DAYS: 125, WINTER_YIELD: 0.2 });
const result = progression(42, true, openings[0], config);
```

The season lengths determine `DAYS_IN_YEAR` and the one-year offline limit. `GAME_DAY_MS / TICKS_PER_DAY` gives the tick duration in milliseconds. `SURVEY_DAYS * TICKS_PER_DAY` gives the survey workload in ticks for one worker. Set resource production, consumption, irrigation, starvation damage and recovery per game day. The engine divides these values by `TICKS_PER_DAY`. Per-tick properties in the configuration and the existing named exports expose the derived amounts.

Set `BEAVER_ARRIVAL_CHANCE_PER_DAY` to the probability of at least one arrival over a full day with housing and food available throughout. The per-tick threshold is `1 - (1 - dailyChance) ** (1 / TICKS_PER_DAY)`. The default is about 16.18% daily and preserves the original 1.75% threshold per tick at the default resolution. Different tick counts preserve the full-day probability under continuous eligibility. They can change the timing of arrivals and when food, housing or work checks occur, so individual seeded runs can differ.

The browser passes `DEFAULT_GAME_CONFIG` to the shared tick engine. In code, pass a custom configuration to `createRun`, `progression` or `survival` to use it for an individual run. Each run uses its configuration for ticks, costs, caps and experiment timing. The simulation commands use the default configuration for baseline and apply named overrides from [scenarios.ts](../simulations/scenarios.ts). See [Balance and simulations](balance.md#simulations) for the CLI and report files.

## Documentation

Edit the `.md.in` file beside each generated guide. Use double braces around a [game constant](constants.md), such as `BERRY_FIELD_BASE_COST` for the first field price (see [the README template](../README.md.in)). [The generator](../scripts/docs.ts) also calculates calendar boundaries, real-time durations and food requirements. Keep recorded test and simulation results fixed until the experiments are repeated.

Run `npm run docs:build` to refresh the Markdown and commit it alongside the templates. The npm `prebuild` hook also refreshes it before `npm run build`. CI runs `npm run docs:check` before building to catch stale files without rewriting them.

## Checks

```sh
npm test -- --run
npm run lint
npm run build
npm run build-storybook
```

For gameplay changes, install Chrome and run `npm run test:e2e`. Leave port 4173 free for the production preview. Playwright reuses any server on 5173, so check that it serves this checkout.

| Command | Purpose |
| --- | --- |
| `npm run coverage` | Check the 90% thresholds |
| `npm run test:e2e:smoke` | Run J01–J03 and J05 |
| `npm run test:e2e -- --grep J04` | Run the full winter |
| `npm run test:e2e -- --project=development` | Check the Debug Panel and shared behavior |
| `npm run test:e2e:report` | Inspect failures, traces and screenshots |

Keep rates, base prices and ratios in [game.ts](../src/config/game.ts). Use [buildingCosts.ts](../src/utils/buildingCosts.ts) and [storage.ts](../src/utils/storage.ts) for calculated prices. Derive functional test inputs from these settings. Keep explicit expected values for recorded balance outcomes and verify formulas independently. Test purchases just below and at the displayed cost. In [simulation tests](../tests/simulation/simulateTicks.test.ts), compare single ticks, day jumps and offline progress across days 100, 200, 300 and 400. One day is 10 ticks.

## Playtests

Give players only the goal. Watch what they use to decide. Each linked Chrome test has an independent starting colony.

| Test | Goal | What to check |
| --- | --- | --- |
| [J01](../tests/e2e/journeys/first-steps.spec.ts) | Grow food automatically | Do players notice the first field at 10 berries? |
| [J02](../tests/e2e/journeys/first-lodge.spec.ts) | Build a lodge | Can they predict how much food conversion leaves? |
| [J03](../tests/e2e/journeys/first-worker.spec.ts) | Produce wood | Do they know arrivals need jobs? |
| [J04](../tests/e2e/journeys/survive-winter.spec.ts) | Feed two beavers until spring | Which numbers guide the last purchase? |
| [J05](../tests/e2e/journeys/return-to-colony.spec.ts) | Return to a paused colony | Can they tell whether time resumed? |

For a second winter, play through day 500. Record when players build, protect fields and start research. In autumn, note staffing, fields, banks and food before and after conversion. Ask who will survive. Track original residents because arrivals can hide deaths.

For new tests, use the [game fixture](../tests/e2e/fixtures/game.fixture.ts), player controls and visible outcomes. The browser clock starts frozen. Use `game.advanceDays(1)` to advance a day.

## Interface

Edit [Home](../src/pages/Home/Home.tsx) for layout, [Tailwind](../tailwind.config.js) for colors and [global styles](../src/styles/globals.css) for typography. Use Fraunces for headings and DM Sans for controls. Check narrow screens and keyboard access, including tooltips on disabled actions.

[ColonyView](../src/features/colony/components/ColonyView/ColonyView.tsx) selects the seasonal illustration and gives each resident a PixiJS sprite. Keep all four illustrations at the same 3:1 framing so the sprites stay on the banks. [RiverEffects](../src/features/colony/components/ColonyView/RiverEffects.tsx) draws the foam and caustics on a separate canvas clipped to the river. Check both animations with the game paused and with reduced motion enabled.

Keep the conversion warning tied to current residents and label the Lodge forecast for full housing. Show available mud and remaining digger-days when previewing bank protection.

Regenerate the WebP logos from the repository root with `cwebp`.

```sh
for width in 192 384 576; do
  cwebp -quiet -q 90 -m 6 -sharp_yuv -resize "$width" 0 docs/assets/damn-beavers-logo.png -o "public/damn-beavers-$width.webp"
done
```

## Deployment

The [workflow](../.github/workflows/deploy.yml) checks documentation, lint, Vitest, the production build, Storybook and Chrome smoke tests before publishing. Pull requests to `main` build both targets without publishing.

| Push | Branch with generated files | Site |
| --- | --- | --- |
| `main` | `gh-pages-devel` and `gh-pages` under `devel/` | [Staging](https://tucano.github.io/damn-beavers/devel/) |
| `main` | `gh-pages` under `storybook/` | [Storybook](https://tucano.github.io/damn-beavers/storybook/) |
| Numeric version tag such as `0.4.7` | `gh-pages` | [Production](https://tucano.github.io/damn-beavers/) |

For staging, run `npm run build:staging` then `npm run preview:staging`. Check [the staging preview](http://localhost:4173/damn-beavers/devel/) for the Debug Panel and Git commit. Vite builds `dist-staging/` in staging mode with `NODE_ENV=development`. Staging uses separate saves, tab locks, language and panel preferences because both sites share an origin.

For production, run `npm run build` then `npm run preview`. Check [the production preview](http://localhost:4173/damn-beavers/) for missing assets and confirm the Debug Panel is absent. Match the tag to the version in `package.json` before pushing it. Use three numeric components without a `v` prefix. Manual `npm run deploy` publishes `dist/` directly to production.

### GitHub Pages setup

In `tucano/damn-beavers`, set **Settings → Pages → Deploy from a branch** to `gh-pages` and `/ (root)`. Both environments use this site and the built-in `GITHUB_TOKEN`. The staging build script sets `NODE_ENV` directly, so no environment file is required.

The workflow queues pushes to avoid concurrent writes to `gh-pages`. A push to `main` records the staging build on `gh-pages-devel` and publishes `devel/` and `storybook/` together on `gh-pages`. A release or manual `npm run deploy` replaces production files while preserving `devel/` and `storybook/`. After either workflow deployment, Actions explicitly requests a Pages build.
