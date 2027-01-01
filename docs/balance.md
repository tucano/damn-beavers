# Colony balance and progression

[Current player rules](../README.md) · [Balance constants](../src/config/game.ts) · [Open questions](../ROADMAP.md)

## Opening strategies

Run `npm run test:e2e -- tests/e2e/economy` in [Chrome](browser-tests.md). The [progression tests](../tests/e2e/economy/progression.spec.ts) buy at most one field daily after ten gathers, then convert surplus in installments before storage fills. Assign workers six and twelve days after each lodge. Dates are elapsed game days. For random arrivals and storage comparisons see [simulations](simulations.md).

| Fields | Reference hut, estimated seconds | First lodge, seconds | Workshop day | Second lodge without Workshop | Second lodge with Workshop |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 122 | 162 | 198 | 307 | 292 |
| 12 | 100 | 120 | 141 | 187 | 192 |
| 20 | 114 | 109 | 122 | 152 | 158 |

The reference hut estimates start with one field, spring yield of 1.875 food/day, fractional prices and five 100-food conversions. They exclude bonuses and input time. At normal speed one Damn Beavers day takes a second.

## First-year baseline

With twenty fields the first lodge is affordable on day 109. With just one lodge, workers assigned on days 115 and 121 end the year at the limits of 100 wood and 1,000 berries. Reloading preserves both balances.

Reaching four lodges takes two Wood Piles. Even with three sawmill upgrades, eight workers and 20 ordinary fields cannot survive the next winter with only 1,000 berries and no intervention. Expand food storage or improve winter harvests.

The current curve limits new colonies to 11 Wood Piles. The twelfth costs 1,298 wood against a capacity of 1,200. Lodge seven costs 1,436 wood, so six lodges are reachable.

## Winter risk

In Chrome, eight healthy residents entered winter with 20 fields and 6,000 berries in expanded storage. Demand was 68/day and the unprotected harvest was 31.5/day. The tests suppress replacements to track the original residents.

| Strategy | Edible stock after spending | Outcome |
| --- | ---: | --- |
| Keep food | 6,000 | All eight stayed healthy |
| Convert surplus | 700 | All eight died on winter day 57 |
| Deposit 2,000 then convert | 2,700 | All eight reached spring at 30.15% health |
| Protect eight fields then convert | 738 | All eight stayed healthy with 868 berries left |

The last run started eleven days earlier with the same stocks, room for 7,000 berries and four Mud Pits. Eight diggers collected 110 mud and spent 106.25. The autumn surplus added 638 berries before conversion. With no banks, full meals require 3,650 berries and survival requires more than 2,290. The warning reflects current staffing and food after conversion. Future arrivals and spending can change the outcome.

With fixed daily demand D, harvest H and stock B, a healthy resident loses `5 × max(0, 100 × (D − H) − B) / D` health over winter, capped at death. This assumes no changes to staffing or spending. An 80% ration for the entire winter is lethal on the final tick. See [winter tests](../tests/e2e/economy/second-winter.spec.ts).

## Planting or protecting five fields

On day 358 plant five fields or dig for 42 days and protect each field as soon as affordable. Planting costs 190, 518 or 1,958 berries starting from 6, 12 or 20 fields. Before overflow, this adds 1,323 autumn berries and 787.5 winter berries. Banks cost 52.5 mud, forgo 15.12 Workshop wood and add 2,362.5 winter berries. Four residents survived all six runs.

## Reference mechanics

[Kittens Game](https://kittensgame.com/web/) 1.6.1.12.r184 starts in spring. Its [fields and huts](https://kittensgame.com/web/js/buildings.js) grow in price by ×1.12 and ×2.5. Both games start with a [100-to-one exchange](https://kittensgame.com/web/js/workshop.js). Its [research](https://kittensgame.com/web/js/science.js) unlocks jobs and buildings together.

[Axes](https://kittensgame.com/web/js/workshop.js) add bonuses to one job multiplier. Mills apply a separate [production factor](https://kittensgame.com/web/game.js). With mineral and iron axes and three basic mills, two woodcutters yield `2 × 0.018 × (1 + 0.70 + 0.50) × (1 + 0.30) = 0.10296` wood/tick before other effects. Damn Beavers compounds worker output across three sawmill levels.
