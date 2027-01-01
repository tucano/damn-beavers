# Damn Beavers

<img src="docs/assets/damn-beavers-logo.png" alt="Damn Beavers logo" width="420">

Damn Beavers is an incremental colony game inspired by [Kittens Game](https://kittensgame.com/web/). Grow enough food to survive winter, build lodges and put your beavers to work.

The dashboard opens with a panoramic view of the colony's riverbank and surrounding hills. The landscape and water effects change with the in-game seasons. One animated sprite appears on the banks for each resident beaver.

[Play on GitHub Pages](https://tucano.github.io/damn-beavers/) · [Development roadmap](ROADMAP.md) · [Release history](docs/CHANGELOG.md)

Choose **English** or **Italiano** in the footer. The game starts in Italian for Italian browsers and in English otherwise. Your choice is saved locally and applies immediately.

## Your first colony

1. Gather ten berries and buy a **Berry Field**. It grows food automatically. The next field costs 11 berries. Each price grows by ×1.18 before rounding down.
2. **Gnaw Wood** exchanges 100 berries for one wood. **Convert surplus** makes whole units while reserving ten days of food for all housing places or current residents, whichever is greater. It plans for at least two beavers. At the initial limit of 1,000 berries, convert in batches to fund the first lodge. Single conversions and purchases can spend that reserve.
3. Build a **Lodge** for 50 wood to open the Job Board. Each lodge adds two places. Prices grow by ×1.75. With room, a full meal and enough food for the newcomer’s next ration, the arrival chance is 1.75% per tick, about 5.7 eligible days on average.
4. Assign unemployed arrivals with **+** or **+All**. Each Wood Gnawer produces 0.18 wood/day. Save 87 wood for a second lodge or spend 25 on a **Workshop** to double worker output and unlock digging.

Actions appear as you progress. Hover or focus buttons for details, including disabled actions. Escape closes tooltips. A leading `<` means a rounded balance is still below the displayed whole unit.

## Resource storage

Build storage with wood. Each purchase adds the initial capacity and increases that building’s base price by ×1.5 per level, rounded up. Convert only as much as fits. A full store loses excess production after meals, including while offline. Older saves keep surplus stock until spent.

| Building | Capacity per level | First cost in wood |
| --- | ---: | ---: |
| Berry Store | 1,000 berries | 10 |
| Wood Pile | 100 wood | 15 |
| Mud Pit | 25 mud | 10 |
| Library | 50 Science | 25 |

The third lodge costs 153 wood, so buy a Wood Pile first. The Mud Pit appears with digging and the Library after the survey.

## Riverbank projects

After the Workshop, Mud Diggers gather 1.25 mud/day each. **Protect Field** builds a permanent bank for 7.5 mud initially. Each price grows by ×1.15 before rounding up to a full digger-day.

**Survey Riverbank** costs 15 wood, 5 mud and ten worker-days. Surveyors return to the unemployed pool on completion. Assign Researchers to earn 1.25 Science/day each.

| Project | Cost | Effect |
| --- | --- | --- |
| Irrigation | 10 Science | Each Irrigator tends up to three fields, adding 3.15 berries per field daily in all seasons. |
| Food Store | 10 Science and 20 wood | Deposit up to 2,000 berries for meals only. Withdraw up to the free space in berry storage. |
| River Sawmill | 10, 20, 40 Science and 25, 50, 100 wood | Levels require two, three and four lodges. Each boosts worker output by ×1.5, reaching 1.215 wood/day per worker. Conversions stay unchanged. |

## Keeping the colony fed

A day lasts ten ticks, about one second. Each season lasts 100 days. Winter comes first.

| Berries per field per day | First winter | Later winters | Spring | Summer and autumn |
| --- | ---: | ---: | ---: | ---: |
| Ordinary | 3.15 | 1.575 | 9.45 | 6.30 |
| Protected | 6.30 | 6.30 | 9.45 | 6.30 |

Every resident needs 8.5 berries/day. A full lodge needs six ordinary fields in the first winter and eleven in later winters, or three protected fields in any winter. The Lodge tooltip forecasts full housing. Village Actions warns of shortfalls for current residents and shows what a batch conversion would leave.

Meals use loose berries first, then deposits. Residents share food equally. Each full ration restores 0.05 health per tick up to 100. A missed fraction costs the same fraction of 0.5 health. A healthy beaver dies after 20 days without food. See [winter scenarios](docs/balance.md#winter-risk).

## Pausing and saving

**Pause** stops time while actions remain available. Reloading restores the colony, pause state and panel layout. The game saves changes locally about once per second and when leaving. Use one tab per origin. Close the active tab and click **Try again** to switch tabs. Web Locks require HTTPS or localhost.

After at least ten seconds away from a running save, choose **Advance** or **Skip elapsed time**. Each whole second advances one day, up to 400 days. Work, meals, arrivals and starvation continue during catch-up.

For **Unsaved changes**, keep the tab open, restore storage access or free space and select **Retry save**. If loading fails, restore access and select **Try again**. Use **Download original records** before leaving a damaged save.

## Run locally

Use Node.js 24 and npm. From a fresh checkout, run `npm ci` and `npm run dev`. Open [the local game](http://localhost:5173/damn-beavers/) using the port printed by Vite.

| I want to… | Guide |
| --- | --- |
| Make a change or use the Debug Panel | [Development](docs/development.md) |
| Browse the UI component catalog | [Storybook](docs/development.md#storybook) |
| Preview sprites, seasonal backdrops and river animation | [Colony visuals](docs/development.md#colony-visuals) |
| Run Chrome checks or observe a new player | [Browser tests](docs/browser-tests.md) · [Player journeys](docs/journeys/README.md) |
| Understand prices and unlocks | [Balance and Chrome results](docs/balance.md) |
| Compare storage limits offline | [Simulation commands and results](docs/simulations.md) |
| Change typography, colors or graphics | [Riverbank design](docs/design.md) |
| Preview or publish a release | [Deployment](docs/deployment.md) |

## License

Copyright © 2026 [tucano](https://github.com/tucano). Released under the [MIT License](LICENSE). The bundled [DM Sans](public/licenses/dm-sans.txt) and [Fraunces](public/licenses/fraunces.txt) fonts retain their own licenses.

Created with the help of Gemini - Built for the Beaver Empire.
