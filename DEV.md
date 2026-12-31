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

### Player journeys

Run `npm run test:e2e` with Google Chrome installed and port 4173 free. See the [Playwright guide](e2e/README.md) for focused runs and failure reports.

### Browser regression checks

The scripts below use Google Chrome and `playwright-core`. Each creates an isolated browser context. To run them without changing project dependencies, install the browser driver in a temporary directory in a POSIX shell.

```bash
driver_dir=$(mktemp -d)
npm install --prefix "$driver_dir" --no-save playwright-core
export NODE_PATH="$driver_dir/node_modules"
```

Start the dev server and the [production preview](INSTALL.md) in separate terminals. Adjust the URLs if Vite chose different ports.

```bash
node verification/verify_job_board_and_speed.cjs http://localhost:5173/damn-beavers/
node verification/verify_colony.cjs http://localhost:4173/damn-beavers/
node verification/verify_saves.cjs http://localhost:5173/damn-beavers/ http://localhost:4173/damn-beavers/
node verification/verify_brand.cjs http://localhost:5173/damn-beavers/ http://localhost:4173/damn-beavers/
node verification/verify_hunger.cjs http://localhost:5173/damn-beavers/ http://localhost:4173/damn-beavers/
```

The first script tests keyboard access, layout, both resets and the accelerated clock. The second runs a production colony through construction, assignment and reload. The third checks tab ownership, damaged records, denied storage and quota exhaustion. The fourth checks the favicon, page title, logo dimensions and density-specific downloads. The fifth checks winter rations, gradual spring recovery, pause, reload and the health cap. The browser scripts run separately from Vitest.

## Header graphics

The [source PNG](assets/damn-beavers-logo.png) is used by the README. Keep it outside `public/` so Vite ships only the optimized variants and [SVG favicon](public/favicon.svg). If the artwork changes, regenerate the transparent WebP files from the repository root with the `cwebp` encoder.

```bash
for width in 192 384 576; do
  cwebp -quiet -q 90 -m 6 -sharp_yuv -resize "$width" 0 assets/damn-beavers-logo.png -o "public/damn-beavers-$width.webp"
done
```

[AppBar](src/components/ui/AppBar.tsx) displays the logo at 144 or 176 CSS pixels wide. Check the icon at 16 and 32 pixels on both light and dark backgrounds.
