# Damn Beavers

<img src="public/damn-beavers-logo.png" alt="Damn Beavers logo" width="420">

Damn Beavers is an incremental colony game inspired by [Kittens Game](https://kittensgame.com/web/). Grow enough food to survive winter, build lodges and put your beavers to work.

[Play on GitHub Pages](https://tucano.github.io/damn-beavers/) · [Development roadmap](ROADMAP.md)

## Your first colony

1. Click **Gather Berries** ten times and buy your first **Berry Field**. Fields produce berries automatically. Each new field costs more than the last.
2. Expand your fields before spending food on wood. **Gnaw Wood** trades 100 berries for 1 wood.
3. Spend 50 wood on the first **Lodge**. Each lodge adds two places. New beavers arrive randomly while space is available.
4. Assign a **Wood Gnawer** on the Job Board to produce 0.18 wood per game day. Every beaver eats 8.5 berries per day, including unemployed beavers. Hunger damages health and can kill a beaver.

**Winter tip** — A field produces 1.575 berries per day in winter, 9.45 in spring and 6.3 in summer and autumn. A full first lodge needs 17 berries per day. Eleven fields cover that demand in winter. Keep some berries in reserve for the next tick.

The game saves automatically in browser local storage. Reloading restores the colony and pause state. Local development and GitHub Pages have separate saves. Time does not advance while the page is closed.

Mud is tracked and available through development controls. It has no player-facing production or use yet. Research, dams, power and trade are [future plans](ROADMAP.md).

## Run locally

Use npm and Node.js `^20.19.0 || ^22.12.0 || >=24.0.0`. The deployment workflow uses Node 20.

```bash
git clone https://github.com/tucano/damn-beavers.git
cd damn-beavers
npm ci
npm run dev
```

Open [localhost:5173/damn-beavers/](http://localhost:5173/damn-beavers/) or use the port printed by Vite. Keep the `/damn-beavers/` base path. **Dev Controls** are available in development only. They affect the local save.

## Check a change

| Command | Purpose |
| --- | --- |
| `npm test -- --run` | Run Vitest once with jsdom and Testing Library |
| `npm test` | Watch tests during development |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check and build the production bundle in `dist/` |
| `npm run preview` | Serve the built bundle locally |

For a quick browser check, buy a field, watch berries accumulate, pause and reload. Confirm that the field, balance and pause state survive. Resume and check that production restarts.

[GitHub Actions](.github/workflows/deploy.yml) runs lint and build for pull requests targeting `main` and pushes to `main`. Pushes to `main` also deploy to `gh-pages`. Run Vitest locally until it is part of CI.

## Where the game runs

- [Home](src/pages/Home.tsx) assembles the React dashboard from [UI components](src/components/ui) styled with Tailwind CSS and Lucide icons.
- [useGameTime](src/hooks/useGameTime.ts) advances the [clock](src/store/useTimeStore.ts) every 100 ms at normal speed. Ten ticks make one day. Four 100-day seasons make a year, starting in winter.
- [Zustand stores](src/store) persist state separately. The [beaver](src/store/useBeaverStore.ts) and [field](src/store/useBerryFieldStore.ts) stores subscribe to tick changes for consumption, jobs, arrivals and harvests.
- [Game constants](src/config/game.ts) define timing, rates and building costs. [Calendar helpers](src/utils/gameTimeHelper.ts) map elapsed days to years and seasons.

Created with the help of Gemini - Built for the Beaver Empire.
