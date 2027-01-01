<!-- Generated from development.md.in by npm run docs:build. Edit the template. -->

# Development

[Run locally](../README.md#run-locally) · [Balance and simulations](balance.md) · [All npm scripts](../package.json)

Use a separate browser profile. Tabs on the same origin share a save. The development **Debug Panel** changes that save, including while paused. Use it to add resources or residents and switch to 100× speed. **Reset Time** keeps the colony. **Reset All** erases it.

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

Keep rates in [game.ts](../src/config/game.ts) and prices in [buildingCosts.ts](../src/utils/buildingCosts.ts). Test purchases just below and at the displayed cost. In [simulation tests](../tests/store/simulation.test.ts), compare single ticks, day jumps and offline progress across days 100, 200, 300 and 400. One day is 10 ticks.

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

Run `npm run build` then `npm run preview`. Check [the preview](http://localhost:4173/damn-beavers/) for missing assets and confirm the Debug Panel is absent.

The [workflow](../.github/workflows/deploy.yml) runs lint, Vitest, build and Chrome smoke tests on pull requests to `main`. **Pushing to `main` publishes the build** after those checks pass. GitHub Pages serves the root of the generated `gh-pages` branch. Verify the [live game](https://tucano.github.io/damn-beavers/) after release. Manual `npm run deploy` also changes the live site.
