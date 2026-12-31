# Developing Damn Beavers

Use Node.js 24 and npm to match [CI](.github/workflows/deploy.yml). The repository already contains the Vite, React, TypeScript, Tailwind and Vitest configuration. From the project root, install the locked dependencies with `npm ci`.

Check [the development URL](http://localhost:5173/damn-beavers/) before starting a server. If it is offline, run `npm run dev` and use the URL Vite prints. Keep the `/damn-beavers/` path. See [INSTALL.md](INSTALL.md) for the production preview and deployment process.

## Testing a colony

Use a separate browser profile. Saves persist across reloads, and only one tab per origin can own the colony. A different path on the same origin still shares storage.

Dev Controls are available in development builds. They write to the same local save as ordinary actions.

| Control | Effect |
| --- | --- |
| + Beaver | Adds an unemployed beaver even without housing. The beaver still consumes food. |
| Resource buttons | Add the displayed amounts immediately, even while paused. |
| 100x Speed / 1x Speed | Switches the clock speed. Accelerated play excludes hidden time and caps delayed batches. |
| Reset Time | After confirmation, returns to Year 1, Winter, Day 1. Keeps the roster, ages, jobs, health, buildings, balances, speed and pause state. Sets existing birthdays to elapsed day zero and adds a log entry. |
| Reset All | After confirmation, clears the colony and old log, creates the initial log entries and starts the clock at normal speed. |

## Checks before a commit

```bash
npm test -- --run
npm run lint
npm run build
```

Use `npm test` for watch mode. Keep balance values in [game config](src/config/game.ts). One day is ten ticks. When changing simulation logic, compare individual ticks with day jumps and check all four season boundaries in [simulation tests](src/store/simulation.test.ts).

### Browser regression checks

Run `npm run test:e2e` with Google Chrome installed and port 4173 free. Playwright builds the production preview and starts or reuses the development server on port 5173. Each test uses isolated browser storage.

- [Player journeys](docs/journeys/README.md) exercise the production build.
- [Shared regression tests](e2e/regression) check the colony, saves, seasonal hunger, branding and action visibility in both builds.
- [Development tests](e2e/dev) cover keyboard access, the Job Board layout, the accelerated clock and both resets.

See the [Playwright guide](e2e/README.md) for focused runs, screenshots and failure reports.

## Offline simulation benchmark

Run `npx vitest bench --run src/store/simulation.bench.ts`. On the development machine a well-fed colony of 4 took 0.48 ms on average for 400 days. With 100 residents the same jump took 3.38 ms and 4,000 days took 34.13 ms. These timings cover simulation only. The one-year limit bounds the work and spans every season.

## Header graphics

The [source PNG](assets/damn-beavers-logo.png) is used by the README. Keep it outside `public/` so Vite ships only the optimized variants and [SVG favicon](public/favicon.svg). If the artwork changes, regenerate the transparent WebP files from the repository root with the `cwebp` encoder.

```bash
for width in 192 384 576; do
  cwebp -quiet -q 90 -m 6 -sharp_yuv -resize "$width" 0 assets/damn-beavers-logo.png -o "public/damn-beavers-$width.webp"
done
```

[AppBar](src/components/ui/AppBar.tsx) displays the logo at 144 or 176 CSS pixels wide. Check the icon at 16 and 32 pixels on both light and dark backgrounds.
