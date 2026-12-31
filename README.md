# Damn Beavers

<img src="assets/damn-beavers-logo.png" alt="Damn Beavers logo" width="420">

Damn Beavers is an incremental colony game inspired by [Kittens Game](https://kittensgame.com/web/). Grow enough food to survive winter, build lodges and put your beavers to work.

[Play on GitHub Pages](https://tucano.github.io/damn-beavers/) · [Development roadmap](ROADMAP.md) · [Release history](CHANGELOG.md)

## Your first colony

1. In **Village Actions**, click **Gather Berries** ten times and buy a **Berry Field**. It starts producing automatically. The next field costs 11 berries. The button shows the current season’s daily yield per field.
2. Reinvest in fields before converting food. **Gnaw Wood** trades 100 berries for 1 wood. **Convert surplus** makes as much whole wood as possible in one click while keeping a food reserve. With 5,170 berries you can make 50 wood and keep 170 berries.
3. Build the first lodge for 50 wood to unlock the **Job Board**. Each lodge adds two places. While any place is free, the colony has a 1.75% chance per tick of attracting one beaver. The average wait is about 5.7 game days, with no guaranteed deadline.
4. Once a beaver arrives, use **+** or **+All** on the **Job Board** to assign Wood Gnawers. Each adds 0.18 wood per day. New arrivals start unemployed. **Your Beavers** shows each assignment. The second lodge costs 87 wood.

The first lodge opens **Riverbank Projects**. Spend 25 wood on a permanent **Workshop** to double each Wood Gnawer’s output to 0.36 wood per day, or save for another lodge. With two workers the extra wood covers the cost in about 69 days. Berry conversions are unchanged. There are no storage caps.

After building the Workshop, move an unemployed beaver to **Mud Digger**. Each digger gathers 1.25 mud per day. Use **Protect Field** to spend 2.5 mud on a permanent earthen bank. A protected field produces 6.30 berries per winter day instead of 3.15. Other seasons are unchanged. Existing mud balances become visible with the Workshop.

## Converting surplus berries

The batch button shows the wood gained, berries spent and minimum reserve. It protects ten days of food at 8.5 berries per beaver per day, counting all housing places or the actual population, whichever is larger. Before your first lodge it plans for two beavers. It assumes no future harvests.

| Housing | Protected berries | Minimum berries for a batch | Wood from 1,000 berries | Berries left |
| --- | ---: | ---: | ---: | ---: |
| No lodge or one lodge | 170 | 270 | 8 | 200 |
| Two lodges | 340 | 440 | 6 | 400 |

Only **Convert surplus** protects this reserve. Single conversions and field purchases can still spend it. Building another lodge increases the target for future batches.

## Keeping the colony fed

A game day takes ten ticks (about one second at normal speed). The year starts in winter and each season lasts 100 days.

| Berries per game day | Winter | Spring | Summer | Autumn |
| --- | ---: | ---: | ---: | ---: |
| One field | 3.15 | 9.45 | 6.30 | 6.30 |
| Six fields | 18.90 | 56.70 | 37.80 | 37.80 |
| Six fields after feeding two beavers | +1.90 | +39.70 | +20.80 | +20.80 |

Every beaver needs 8.5 berries per day, even when unemployed. **Statistics** shows the current season’s daily balance before purchases. An amber message means you are using reserves. A red warning shows the share of a full ration each beaver will receive next tick and the expected health loss. A green message shows when injured beavers can recover. Six fields can feed a full lodge even in winter with no reserves.

After each harvest, the colony shares available berries equally, regardless of job or list order. A full ration is 0.85 berries per beaver per tick. Extra berries stay in storage. If food runs short, each beaver loses 0.5 health multiplied by the fraction of the ration missing.

| Ration per beaver | Berries eaten per tick | Health change per tick |
| --- | ---: | ---: |
| Full | 0.85 | +0.05, capped at 100 health |
| Half | 0.425 | −0.25 |
| None | 0 | −0.5 |

For example, five winter fields produce 15.75 berries per day. With two beavers and no reserves, each gets 7.875 berries and loses about 0.37 health per day. With full rations, both recover up to 0.5 health per day. Stored berries work as well as fresh harvests. Healing costs no extra food and stops as soon as a ration is incomplete. A healthy beaver dies after 20 days with no food at all. Age has no effect on survival.

## Pausing and saving

**Pause** stops the clock. Gathering, purchases and job changes still work. The game saves the colony as a single snapshot in browser local storage about once a second when changes are pending and flushes pending changes when you hide or leave the page. Reloading restores the colony and pause state.

**One tab controls the colony at a time.** Close the active tab and click **Try again** in another tab to load the latest save. This requires a browser with Web Locks on HTTPS or localhost. Local development and GitHub Pages have separate saves. Background tabs can run slowly. When you reopen a running save after at least ten seconds away, choose **Advance** or **Skip elapsed time**. Each whole second counts as one game day, up to 400 days. The clock waits for your choice. Advancing includes meals, starvation, arrivals and work. A paused save or a save without a timestamp skips catch-up.

**Unsaved changes** means the latest progress exists only in this tab. Keep it open, allow site storage or free space without clearing this site’s data, then click **Retry save**. If you leave before saving succeeds, you can lose changes since the last successful save. If the game cannot read your save at startup, it stops before starting a new colony. Restore access and click **Try again**.

If a recovery notice appears, use **Download original records** before leaving the page to keep a copy of the damaged data. The game keeps valid entries and falls back to defaults for unusable data.

## Run locally

Use npm and Node.js 24 to match the deployment workflow.

```bash
git clone https://github.com/tucano/damn-beavers.git
cd damn-beavers
npm ci
npm run dev
```

Open [localhost:5173/damn-beavers/](http://localhost:5173/damn-beavers/) or use the port printed by Vite. Keep the `/damn-beavers/` base path. **Dev Controls** are available in development only. They affect the local save. **100x Speed** targets 100 game days per second while the tab is visible. It skips hidden time and limits catch-up after long browser stalls.

**+ Beaver** bypasses housing limits. You still need a lodge to unlock the Job Board. Both resets require confirmation. **Reset Time** rewinds the calendar and sets existing birthdays to the first day while preserving ages, jobs, health, resources, buildings, speed and pause state. **Reset All** erases the local colony and starts a new one at normal speed.

## Check a change

| Command | Purpose |
| --- | --- |
| `npm test -- --run` | Run Vitest once with jsdom and Testing Library |
| `npm run test:e2e` | Run five [player journeys](docs/journeys/README.md) and browser regression tests in Google Chrome ([setup and project selection](e2e/README.md)) |
| `npm run test:e2e:smoke` | Run four short production journeys |
| `npm run test:e2e:report` | Open the latest Playwright HTML report |
| `npm test` | Watch tests during development |
| `npm run coverage` | Run Vitest with V8 coverage. Each project-wide metric (statements, branches, functions and lines) must reach 90%. View the terminal summary, open `coverage/index.html` or use `coverage/lcov.info`. |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check and build the production bundle in `dist/` |
| `npm run preview` | Serve the built bundle locally |

See the [development guide](DEV.md) for browser regression checks and the [deployment guide](INSTALL.md) for production previews. Use a separate browser profile for gameplay tests. For a quick browser check, buy a field, watch berries accumulate, pause and reload. Confirm that the field, balance and pause state survive. Resume and check that production restarts.

[GitHub Actions](.github/workflows/deploy.yml) runs lint, Vitest, the production build and four Chrome smoke tests for pull requests targeting `main` and pushes to `main`. Pushes to `main` also deploy to `gh-pages`.

## Visual identity

The **Riverbank** theme draws its forest greens, cream lettering and warm wood tones from the [beaver logo](assets/damn-beavers-logo.png). The sticky header keeps the calendar, pause control and resource counts visible while you scroll.

### Typography

**Fraunces** gives panel headings their distinctive serif lettering. **DM Sans** covers controls, descriptions and statistics. The clock and resource counters use tabular figures so each digit takes up the same width as values change. The game serves both variable fonts locally as WOFF2 files.

### Color palette

| Theme token | Hex | Interface role |
| --- | --- | --- |
| `canvas` | `#111A16` | Page background |
| `panel` | `#1C2A23` | Dashboard panels and resource counters |
| `inset` | `#16221C` | Daily food balance, action backgrounds and activity log |
| `raised` | `#25372D` | Icon backgrounds and hover states |
| `line` | `#384D40` | Borders and dividers |
| `ink` | `#F6EAD4` | Headings, labels and values |
| `muted` | `#B5C2B3` | Costs, timestamps and secondary text |
| `gold` | `#F4CB85` | Gather Berries, keyboard focus, population and reserve warnings |
| `gold-ink` | `#2B2116` | Text and icons on gold backgrounds |
| `bark` | `#E8B38B` | Wood count and conversion actions |
| `moss` | `#A8D19C` | Berries, fields and health recovery |
| `river` | `#A5D2C7` | Lodges, panel icons and informational messages |
| `danger` | `#FFAC9B` | Food shortages, low health and errors |

### Layout and feedback

On phones, **Village Actions** appears first. From 768 px, statistics and actions sit side by side above the activity log. From 1024 px, actions occupy the wider center column, with colony details on the left and the log on the right.

**Gather Berries** has a solid gold background. **Gnaw Wood**, **Berry Field** and **Lodge** gain a colored border when you can afford them. Costs and benefits stay visible while the buttons are disabled. A gold outline marks keyboard focus.

Edit the [Tailwind theme](tailwind.config.js) for colors and font stacks, [shared styles](src/index.css) for typography and control states, and [Home](src/pages/Home.tsx) for the responsive grid.

## Where the game runs

- [Home](src/pages/Home.tsx) assembles the React dashboard from [UI components](src/components/ui) styled with Tailwind CSS and Lucide icons.
- [useGameTime](src/hooks/useGameTime.ts) advances the [clock](src/store/useTimeStore.ts) every 100 ms at normal speed. Ten ticks make one day. Four 100-day seasons make a year, starting in winter.
- [Zustand stores](src/store) share a [storage adapter](src/store/saveStorage.ts). It reads legacy keys until the first successful snapshot and then uses `damn-beavers:save:v1`. The [simulation](src/store/simulation.ts) processes each tick in order, from harvest through feeding and aging to wood production and new arrivals. Live ticks and day jumps use the same code.
- [Game constants](src/config/game.ts) define timing, rates and building costs. [Building costs](src/utils/buildingCosts.ts) are shared by the action buttons and the stores. A leading `<` on a balance means rounding would otherwise show a whole unit you cannot spend yet. [Calendar helpers](src/utils/gameTimeHelper.ts) map elapsed days to years and seasons.

Created with the help of Gemini - Built for the Beaver Empire.
