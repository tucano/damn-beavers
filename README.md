# Damn Beavers

<img src="docs/assets/damn-beavers-logo.png" alt="Damn Beavers logo" width="420">

Damn Beavers is an incremental colony game inspired by [Kittens Game](https://kittensgame.com/web/). Grow enough food to survive winter, build lodges and put your beavers to work.

[Play on GitHub Pages](https://tucano.github.io/damn-beavers/) · [Development roadmap](ROADMAP.md) · [Release history](docs/CHANGELOG.md)

All available panels start expanded. Your Beavers appears while the colony has residents. The development-only Debug Panel sits in a full-width row below the header. Its **Reset All** restores this layout and clears discovered actions. Use the arrow beside a panel heading to collapse or expand it. Your browser remembers each choice after a reload.

## Your first colony

1. In **Village Actions**, click **Gather Berries** ten times and buy a **Berry Field**. It starts producing automatically. The next field costs 11 berries. The button first appears when you can afford a field, then stays visible with its next price. Its tooltip shows how many you own and the current season’s daily yield.
2. Reinvest in fields before converting food. **Gnaw Wood** trades 100 berries for 1 wood. **Convert surplus** makes as much whole wood as possible in one click while keeping a food reserve. With 5,170 berries you can make 50 wood and keep 170 berries.
3. Build the first lodge for 50 wood to unlock the **Job Board**. Each lodge adds two places. With free housing and enough food, the colony has a 1.75% chance per tick of attracting one beaver. The average wait is about 5.7 eligible game days, with no guaranteed deadline.
4. Once a beaver arrives, use **+** or **+All** on the **Job Board** to assign Wood Gnawers. Each adds 0.18 wood per day. New arrivals start unemployed. **Your Beavers** shows each assignment. The second lodge costs 87 wood.

## Riverbank Projects

The first lodge opens a choice. Spend 25 wood on a permanent **Workshop** to double each Wood Gnawer’s output to 0.36 wood per day, or save for another lodge. With two workers the extra wood covers the cost in about 69 days. Berry conversions are unchanged. Loose resources have no storage cap.

After building the Workshop, move an unemployed beaver to **Mud Digger**. Each digger gathers 1.25 mud per day. Use **Protect Field** to spend 2.5 mud on a permanent earthen bank. A protected field produces 6.30 berries per winter day instead of 3.15. Other seasons are unchanged. The header shows Wood and Mud only while their balances are positive, including balances from older saves. Population appears after housing is built or a beaver arrives.

**Winter planning.** The Build Lodge tooltip labels how many lodges you own and the total housing capacity after purchase. Its food comparison assumes full housing and shows daily winter demand, field output and the shortfall or surplus. It stays independent of the current date and berry stocks. Statistics inside the development-only Debug Panel forecasts the current residents against existing stocks.

Berry Field, Gnaw Wood and Convert surplus first appear when affordable. Discovered actions stay visible with their costs and become disabled when resources are insufficient. Discoveries are saved with the colony and cleared by Reset All. Obtaining wood introduces Lodge. Hover or focus a Village Actions button for extra information, including housing unlocks, winter planning and the food reserve. Disabled actions can also be focused to read their tooltips. Escape dismisses them. The first Workshop button describes its unlocks.

The field comparison uses your current mud balance. Starting from zero, two days spent digging instead of gnawing cost 0.72 wood. A new field also grows food outside winter.

**Arrivals pause** after a missed ration. The next meal must also cover the newcomer, counting the next harvest and stored berries. Once both checks pass the usual random roll resumes.

## Riverbank survey

After the Workshop, fund **Survey Riverbank** with 15 wood and 5 mud. Assign Surveyors to complete ten worker-days. Two finish in five days. Reassigning them pauses work without losing progress. On completion they return to the unemployed pool.

## Research

After the survey, assign **Researchers** for 1.25 Science per worker per day. Each branch costs 10 Science and you can complete both in either order.

- **Irrigation** unlocks Irrigators. Each tends up to three fields and adds 3.15 berries per tended field per day in every season. Extra workers beyond the available fields have no effect.
- **Food Store** also costs 20 wood. Deposit up to 2,000 berries or withdraw the entire reserve. Meals use loose berries first, then stored food. Conversions and purchases cannot spend the deposit. The forecast counts both balances.

## Converting surplus berries

A leading `<` means the displayed balance rounds up to a whole unit you cannot spend yet. The batch button shows the wood gained and berries spent. Its tooltip explains the minimum reserve. It protects ten days of food at 8.5 berries per beaver per day, counting all housing places or the actual population, whichever is larger. Before your first lodge it plans for two beavers. It assumes no future harvests.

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

Every beaver needs 8.5 berries per day, even when unemployed. **Statistics** inside the development-only Debug Panel shows the current season’s daily balance before purchases. An amber message means you are using reserves. A red warning shows the share of a full ration each beaver will receive next tick and the expected health loss. A green message shows when injured beavers can recover. Plan for six ordinary fields per full lodge in winter. Four residents need 34 berries a day. Twelve ordinary fields or six protected fields supply 37.8.

After each harvest, the colony shares available berries equally, regardless of job or list order. A full ration is 0.85 berries per beaver per tick. Extra berries stay in storage. If food runs short, each beaver loses 0.5 health multiplied by the fraction of the ration missing.

| Ration per beaver | Berries eaten per tick | Health change per tick |
| --- | ---: | ---: |
| Full | 0.85 | +0.05, capped at 100 health |
| Half | 0.425 | −0.25 |
| None | 0 | −0.5 |

For example, five winter fields produce 15.75 berries per day. With two beavers and no reserves, each gets 7.875 berries and loses about 0.37 health per day. With full rations, both recover up to 0.5 health per day. Stored berries work as well as fresh harvests. Healing costs no extra food and stops as soon as a ration is incomplete. A healthy beaver dies after 20 days with no food at all. Age has no effect on survival.

## Pausing and saving

**Pause** stops the clock. Gathering, purchases and job changes still work. The game saves the colony as a single snapshot in browser local storage about once a second when changes are pending and flushes pending changes when you hide or leave the page. Reloading restores the colony and pause state.

**One tab controls the colony at a time.** Close the active tab and click **Try again** in another tab to load the latest save. This requires a browser with Web Locks on HTTPS or localhost. Local development and GitHub Pages have separate saves. Background tabs can run slowly.

**Returning after a break.** When you reopen a running save after at least ten seconds away, choose **Advance** or **Skip elapsed time**. Each whole second counts as one game day, up to 400 days. The clock waits for your choice. Advancing includes meals, starvation, arrivals and work. A paused save or a save without a timestamp skips catch-up.

**Unsaved changes** means the latest progress exists only in this tab. Keep it open, allow site storage or free space without clearing this site’s data, then click **Retry save**. If you leave before saving succeeds, you can lose changes since the last successful save. If the game cannot read your save at startup, it stops before starting a new colony. Restore access and click **Try again**.

If a recovery notice appears, use **Download original records** before leaving the page to keep a copy of the damaged data. The game keeps valid entries and falls back to defaults for unusable data.

## Run locally

Use Node.js 24 and npm. From a fresh checkout, run `npm ci` and `npm run dev`. Open [the local game](http://localhost:5173/damn-beavers/) using the port printed by Vite.

| I want to… | Guide |
| --- | --- |
| Make a change or use the Debug Panel | [Development](docs/development.md) |
| Run Chrome checks or observe a new player | [Browser tests](docs/browser-tests.md) · [Player journeys](docs/journeys/README.md) |
| Understand prices and unlocks | [Balance and playtests](docs/balance.md) |
| Change typography, colors or graphics | [Riverbank design](docs/design.md) |
| Preview or publish a release | [Deployment](docs/deployment.md) |

## License

Copyright © 2026 [tucano](https://github.com/tucano). Released under the [MIT License](LICENSE). The bundled [DM Sans](public/licenses/dm-sans.txt) and [Fraunces](public/licenses/fraunces.txt) fonts retain their own licenses.

Created with the help of Gemini - Built for the Beaver Empire.
