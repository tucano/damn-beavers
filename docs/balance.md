# Wood Era balance

[Current player rules](../README.md) · [Balance constants](../src/config/game.ts) · [Open questions](../ROADMAP.md)

## Opening strategies

Run `npm run test:e2e -- e2e/economy` to replay the [production scenarios](../e2e/economy/progression.spec.ts). Start with ten gathers and one field. Buy at most one field per day until the target is reached. Use a single surplus conversion as soon as it funds each purchase at a daily check. Assign a Wood Gnawer six and twelve days after each lodge. The clock and arrivals are controlled. These tests measure progression. Discoverability requires human playtests.

The [base exchange](https://kittensgame.com/web/js/workshop.js) costs 100 food per wood in both games. For the reference estimate, start with one field and zero food. Each day add 1.875 food per field in spring and 1.25 in summer. Buy at most one field per day at `10 × 1.12^fieldsOwned`, keeping fractional prices. After reaching the target, save 500 food for five conversions. Multiply elapsed days by two seconds. Ignore caps, weather, bonuses and input time. The Damn Beavers columns are measured in production Chrome, with one second per game day and the batch reserve included.

| Fields | Reference hut, estimated seconds | First lodge, seconds | Workshop day | Second lodge without Workshop | Second lodge with Workshop |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 122 | 162 | 198 | 306 | 291 |
| 12 | 100 | 118 | 139 | 186 | 190 |
| 20 | 114 | 103 | 116 | 146 | 152 |

The 50-wood lodge stays because the two larger openings reach housing within 18 seconds of the simplified reference model. With 6 fields the gap is 40 seconds. The [reference library](https://kittensgame.com/web/js/buildings.js) costs 25 wood and opens research. Our Workshop opens a second job. At 25 instead of 30 wood, its payback with two workers drops from 83.3 to 69.4 days. Building it first now advances the second lodge by 15 days with six fields and delays it by four to six days with larger farms. These runs keep both workers on wood.

One protected field adds the winter output of one more bare field. At the old price a digger gave up eight days of boosted wood, worth 288 berries at the manual exchange rate. At 2.5 mud the trade costs two days, equivalent to 72 berries. Field 19 costs 76 berries. New fields still produce in every season. Protection preserves food stocks when wood and labor are available.

## Winter risk

In the direct expansion runs, the six-, twelve- and twenty-field openings took 22, 28 and 36 clicks through the second lodge. These counts include gathering, fields, two batches, two lodges and two assignments. After housing four workers, stop spending and suppress replacement arrivals. All four original residents died by day 500 with six fields. All four stayed healthy with twelve or twenty. Six unprotected fields leave a winter deficit of 15.1 berries per day, so the ten-day conversion reserve can run out.

## First-year baseline

With twenty fields by day 26, buy only the first lodge and assign two workers on days 109 and 115. On day 400 both workers had full health, 103.68 wood and 38,893.65 berries. Pause and reload preserved the balances. One batch replaced 50 single conversions. An earlier run limited to one single conversion per day reached the first lodge on day 105. The conversion policy and random arrivals differed between runs.

## Reference mechanics

Comparison with the public JavaScript of [Kittens Game](https://kittensgame.com/web/) ([web version 1.6.1.12](https://kittensgame.com/web/version.json), [revision 183](https://kittensgame.com/web/build.version.json)). These are base values before bonuses or weather. The links track the live release.

| Mechanic | Kittens Game | Damn Beavers |
| --- | --- | --- |
| [Clock](https://kittensgame.com/web/game.js) and [seasons](https://kittensgame.com/web/js/calendar.js) | 5 ticks/s, 10 ticks/day, spring first, winter yield 25% | 10 ticks/s, 10 ticks/day, winter first, winter yield 50% |
| [Fields and housing](https://kittensgame.com/web/js/buildings.js) | Field costs 10 and grows by ×1.12, producing 0.125 per tick before seasonal effects. A hut costs 5 wood and grows by ×2.5. | Same starting field cost and ratio, 0.63 per tick. Lodge costs 50 wood and grows by ×1.75, matching the reference’s storage barn pricing. Both huts and lodges add two places. |
| [Population and work](https://kittensgame.com/web/js/village.js) | Arrival progress accumulates at 0.01 per tick. Base food demand is 0.85 and wood output is 0.018 per worker per tick. | One random arrival roll per tick with room. Same base demand and worker output per tick, twice the nominal rate per second. |
| [Unlocks](https://kittensgame.com/web/js/science.js) | Early buildings appear at resource thresholds. Housing opens village management. A library enables scholars and research. Calendar leads to Agriculture, opening farming and storage. | All five village actions are visible initially. The first lodge reveals jobs and the Workshop. The Workshop unlocks Mud Diggers. |
| [Elapsed time](https://kittensgame.com/web/js/time.js) | The early redshift limit is ten years, with two seconds per day. | Players choose whether to advance up to one year. See the [benchmark](../DEV.md#offline-simulation-benchmark). |

See [reference notes](../GAMEPLAY.md) for additional mechanics that remain design ideas.

## Planting or protecting five fields

In the Workshop-first runs, fill both lodges and compare two choices on day 390. Either buy five fields immediately or move one of four Wood Gnawers to digging for ten days and protect five fields on day 400. Return the digger to wood for winter. All four residents survived to day 500 in all six runs.

| Starting fields | Berries spent planting | Extra berries left by planting vs protecting on day 500 |
| ---: | ---: | ---: |
| 6 | 123 | +192 |
| 12 | 244 | +71 |
| 20 | 611 | −296 |

The five new fields earn 315 berries before winter. Both strategies then add 15.75 winter berries per day. Protecting saves the purchase price but gives up 3.60 wood. Keep both costs for now. Planting favors early expansion and protection preserves immediate reserves on larger farms.

## Survey or housing

A second lodge costs 87 wood. Starting a survey with an existing Workshop costs 15 wood and 5 mud. Starting from zero mud takes four digger-days, then ten surveyor-days. With two beavers the project takes seven days. Replacing two boosted Wood Gnawers for that time gives up 5.04 wood. The combined cost is 20.04 wood toward the next lodge, before further conversions.

## Irrigation or reserves

For a full winter with six ordinary fields and four residents, two Irrigators produce enough extra food to finish with 380 berries from an empty start. They give up 72 wood over 100 days compared with two boosted Wood Gnawers. A Food Store with 1,510 berries instead covers the exact deficit, leaving all four workers free. Storage protects food from spending and does not create food. Both cases are covered by [simulation tests](../src/store/engineering.test.ts).
