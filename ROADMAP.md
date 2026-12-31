# Damn Beavers roadmap

See the [README](README.md) for playable rules and the [changelog](CHANGELOG.md) for completed releases.

## 1. Wood Era — playable today

- [x] Gather berries, grow seasonal crops and convert berries into wood.
- [x] Build lodges, attract beavers and assign Wood Gnawers. Invest wood in a permanent Workshop.
- [x] Simulate food consumption, starvation, aging and four seasons.
- [x] Show colony statistics, individual beavers, jobs, village actions and an activity log.
- [x] Save locally, restore on reload and pause the clock.

## 2. Wood Era experiments

Keep live ticks and day jumps equivalent as the economy changes. Measure the first and second lodge before pricing new uses for wood.

### First year with batch conversion

Run `npm run test:e2e -- e2e/economy` to repeat the [production playtest](e2e/economy/progression.spec.ts). Start with ten gathers and one field. Buy at most one field per elapsed day until reaching 20 on day 26. Convert once and buy the first lodge on day 103. For repeatability, force arrivals six days apart and assign them immediately on days 109 and 115. Make no further purchases.

On day 400 both workers had full health, 103.68 wood and 38,893.65 berries. Pause and reload preserved the balances. One batch replaced 50 single conversions. The two-day difference from the older run also reflects the old one-conversion-per-day rule. This is a scripted comparison, not a measure of how quickly players discover the controls.

### Second lodge and winter survival

The [production tests](e2e/economy/progression.spec.ts) compare three field targets. Buy a field once a day when affordable until the target is reached. Use one batch as soon as it funds each lodge at a daily check. Assign a worker six and twelve days after each purchase. Stop spending after the second lodge and suppress further arrivals to count losses among the original four.

| Fields | First lodge | Second lodge | Days between | Clicks through second purchase | Survivors at day 500 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 162 | 306 | 144 | 22 | 0 |
| 12 | 118 | 186 | 68 | 28 | 4 |
| 20 | 103 | 146 | 43 | 36 | 4 |

Clicks include ten gathers, all fields, two batches, two lodges and the first two assignments. Six fields leave a winter deficit of 15.1 berries a day with four residents. Twelve produce a surplus of 3.8. The ten-day batch reserve alone cannot bridge an entire winter.

### First-year playtest before batch conversion

A fresh production build ran for 400 game days in isolated Chrome with a controlled browser clock and no Dev Controls. Ten immediate clicks bought the first field at day zero. The script bought at most one field per day up to 20, then converted at most once per day until the first lodge, assigned available workers daily through day 149 and made no further purchases.

| Elapsed days | One observed run |
| ---: | --- |
| 100 | 20 fields, 46 wood, no beavers |
| 105 | First lodge purchased |
| 106 | First worker assigned (arrival time varies) |
| 400 | Two healthy workers, 104.50 wood and 38,791.10 berries. Pause and reload preserved the colony. |

This measures the economy under one strategy. Human click times and comprehension still need testing. Six fields cover winter demand for two, but twenty fields help pay for housing. Once the lodge fills, those fields produce a winter surplus of 46 berries per day. In spring the surplus reaches 172 per day, enough for 1.72 wood through manual conversion versus 0.36 from both workers. Batch conversion now makes that surplus easier to spend. Leaving a beaver idle saves no food.

### What Kittens Game changes about the pacing

Comparison with the public JavaScript of [Kittens Game](https://kittensgame.com/web/) ([web version 1.6.1.12](https://kittensgame.com/web/version.json), [revision 183](https://kittensgame.com/web/build.version.json)). These are base values before bonuses or weather. The links track the live release.

| Mechanic | Kittens Game | Damn Beavers |
| --- | --- | --- |
| [Clock](https://kittensgame.com/web/game.js) and [seasons](https://kittensgame.com/web/js/calendar.js) | 5 ticks/s, 10 ticks/day, spring first, winter yield 25% | 10 ticks/s, 10 ticks/day, winter first, winter yield 50% |
| [Fields and housing](https://kittensgame.com/web/js/buildings.js) | Field costs 10 and grows by ×1.12, producing 0.125 per tick before seasonal effects. A hut costs 5 wood and grows by ×2.5. | Same starting field cost and ratio, 0.63 per tick. Lodge costs 50 wood and grows by ×1.75, matching the reference’s storage barn pricing. Both huts and lodges add two places. |
| [Population and work](https://kittensgame.com/web/js/village.js) | Arrival progress accumulates at 0.01 per tick. Base food demand is 0.85 and wood output is 0.018 per worker per tick. | One random arrival roll per tick with room. Same base demand and worker output per tick, twice the nominal rate per second. |
| [Unlocks](https://kittensgame.com/web/js/science.js) | Early buildings appear at resource thresholds. Housing opens village management. A library enables scholars and research. Calendar leads to Agriculture, opening farming and storage. | All five village actions are visible initially. The first lodge reveals jobs and the Workshop. The Workshop unlocks Mud Diggers. |

The reference gives wood several competing uses early. Matching isolated numbers misses that relationship. At the base exchange rate, the first home costs five wood there and fifty here. Batch conversion reduces clicks while keeping the resource cost unchanged.

### Timing the first decision

The [base exchange](https://kittensgame.com/web/js/workshop.js) costs 100 food per wood in both games. For the reference estimate, start with one field and zero food. Each day add 1.875 food per field in spring and 1.25 in summer. Buy at most one field per day at 10 × 1.12 raised to the number owned, keeping fractional prices. After reaching the target, save 500 food for five conversions. Multiply elapsed days by two seconds. Ignore caps, weather, bonuses and input time. The Damn Beavers columns are measured in production Chrome, with one second per game day and the batch reserve included.

| Fields | Reference hut, estimated seconds | First lodge, seconds | Workshop day | Second lodge without Workshop | Second lodge with Workshop |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 122 | 162 | 198 | 306 | 291 |
| 12 | 100 | 118 | 139 | 186 | 190 |
| 20 | 114 | 103 | 116 | 146 | 152 |

The 50-wood lodge stays because the two larger openings reach housing within 18 seconds of the simplified reference model. With 6 fields the gap is 40 seconds. The [reference library](https://kittensgame.com/web/js/buildings.js) costs 25 wood and opens research. Our Workshop opens a second job. At 25 instead of 30 wood, its payback with two workers drops from 83.3 to 69.4 days. Building it first now advances the second lodge by 15 days with six fields and delays it by four to six days with larger farms. These runs keep both workers on wood.

One protected field adds the winter output of one more bare field. At the old price a digger gave up eight days of boosted wood, worth 288 berries at the manual exchange rate. At 2.5 mud the trade costs two days, equivalent to 72 berries. Field 19 costs 76 berries. New fields still produce in every season. Protection preserves food stocks when wood and labor are available.

### Next experiments — decisions still open

- [ ] **First session.** Measure time to first field, lodge and assignment with new players. Check whether they notice the Job Board after building a lodge.
- [ ] **Wood economy.** Evaluate the reserve duration and first lodge price separately.
- [ ] **Arrivals during shortages.** Evaluate whether hungry colonies should keep attracting replacements. Arrivals currently depend on free housing regardless of food supply.
- [ ] **Winter preparation.** Compare protecting fields with planting more of them before winter.
- [x] **Offline progress.** Offer up to one year of catch-up on return. Paused colonies stay paused.

## 3. Engineering Era — planned

- [ ] Introduce storage limits, upgrades, Science and a research tree.
- [ ] Prototype seasonal events such as Spring Flood and Dry Season with visible effects and durations.
- [ ] Connect narrative milestones to construction and research unlocks.

## 4. Industrial Era — longer-term ideas

- [ ] Build dams and turbines for Hydro Power and use it to automate sawmills.
- [ ] Explore river trade with neighboring colonies and a dashboard for production and trade routes.
- [ ] Evaluate environmental consequences and prestige bonuses once the economy supports repeat play.
