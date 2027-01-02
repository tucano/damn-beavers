<!-- Generated from balance.md.in by npm run docs:build. Edit the template. -->

# Balance and simulations

[Player guide](../README.md) · [Rates and costs](constants.md) · [Test setup](development.md#checks)

## First settlement compared with Kittens Game

In a fresh Kittens Game save on version `1.6.1.12.r184`, ten Gather catnip clicks paid for the first Catnip Field. The field started producing immediately. Reinvesting the harvest brought the total to 12 fields at 11.25 catnip per second in spring. The first refinement yielded one wood, the Hut appeared at two wood, and building it for five wood opened the Outpost with two empty slots. Once both kittens arrived, assigning one as a Woodcutter added 0.09 wood per second. This was one playthrough with manual gathering and reinvestment. The timing estimates below are separate from that run. [Kittens Game](https://kittensgame.com/web/#)

| Milestone | Kittens Game | Damn Beavers |
| --- | --- | --- |
| First passive food | A field costs 10 catnip. Later fields use a 1.12 price ratio. Spring boosts the base yield by 50%. | A bush costs 10 berries. Later bushes use a 1.18 price ratio, with prices rounded down. The opening winter halves the base yield of 6.3 berries per bush per day. |
| Food to wood | Refine is visible from the start. Each conversion spends 100 catnip for one wood. Starting catnip storage holds 5,000. | Gnaw Wood appears at 100 berries and produces one wood. Convert surplus batches conversions while keeping 10 days of food for at least one full lodge. Starting berry storage holds 1,000. |
| First housing and jobs | Five wood buys two slots. Woodcutters can produce wood once kittens arrive. | 50 wood buys 2 slots. Beavers arrive randomly when food allows and can be assigned as Wood Gnawers. |
| First research and winter preparation | A Library unlocks Scholars and Science. Agriculture unlocks Farmers, whose output is independent of seasons. | A 25-wood Workshop doubles Wood Gnawer output and unlocks Mud Diggers. Mud can protect bushes or fund the Riverbank Survey alongside wood. Completing the survey unlocks research. |

Reference rules beyond the playthrough come from the Kittens Game wiki. [Bonfire buildings](https://wiki.kittensgame.com/en/game-tabs/bonfire) · [Outpost jobs](https://wiki.kittensgame.com/en/game-tabs/outpost) · [Seasons and clock](https://wiki.kittensgame.com/en/general-information/game-mechanics)

- **Funding housing takes more conversions in Damn Beavers.** The conversion rate is identical, so the first hut costs 500 catnip in conversions and the first lodge costs 5,000 berries, before planting costs or food reserves. The first hut fits within one full catnip stockpile. The first lodge takes at least five full berry stockpiles' worth of harvest, even before retaining food. Damn Beavers shows the housing goal at the first positive wood balance, and workers arrive after the lodge is built.
- **Spring changes the pace in opposite ways.** Kittens Game uses 2 seconds per day and starts in spring. Its 12 fields produce enough for two kittens in spring, then fall from 11.25 to 7.5 catnip per second in summer against a base demand of 8.5. Damn Beavers uses 1 second per day and starts in winter. All three openings below reach their first lodge in the following spring, after the 100-day opening winter. The next winter cuts ordinary bush output to a quarter of base yield, so the full-lodge winter forecast gives a different answer from the 10-day conversion reserve. [Kittens' base food demand](https://wiki.kittensgame.com/en/general-information/resources/kittens)
- **Playtest the gap before housing.** Check whether new players reinvest in bushes or wait for the lodge, and how often they convert food along the way. One candidate is to show progress toward the lodge and the benefit of planting another bush where players already convert berries. After settlement, observe when players choose to keep making wood, protect bushes or start the survey.

### Observed browser playthroughs

One fresh save per game at normal speed, using the visible game controls. Times are real seconds from the first Gather click, rounded to the nearest second, and include time spent interacting with the browser. Each run gathered the first ten food units by hand, spent the passive harvest on 12 fields or bushes, then converted food to wood. Kittens Game `1.6.1.12.r184` used five individual refinements. Damn Beavers `v0.6.0` used one Gnaw Wood action and seven Convert surplus batches. Both assigned the first available resident to wood production.

| Observed milestone | Kittens Game | Damn Beavers |
| --- | ---: | ---: |
| First field or bush planted | 10 s | 5 s |
| 12 fields or bushes planted | 69 s | 25 s |
| First wood converted | 76 s | 30 s |
| First hut or lodge built | 115 s | 121 s |
| First Woodcutter or Wood Gnawer assigned | 135 s | 127 s |

Damn Beavers reached first wood earlier, then spent about 91 seconds funding the lodge, compared with about 39 seconds from first wood to the hut. Housing came later in Damn Beavers, on spring day 22, and the shorter wait for an arrival let it assign a worker about eight seconds earlier in this pair of runs. The observed waits from housing to assignment were about 6 seconds in Damn Beavers and 20 in Kittens Game. Beaver arrivals are random, so this single pair cannot establish which game typically gets to the first worker sooner.

For 12 fields, the existing Kittens Game estimate below puts the hut at 100 seconds. The observed hut took 115 seconds. That estimate covers housing only. With 12 bushes, the controlled Damn Beavers browser test reaches the first lodge at 120 seconds and forces the first arrival and assignment six game days later, equivalent to 126 seconds at default speed. The live run reached those milestones at 121 and 127 seconds.

### First-lodge preview comparison

Two fresh Chrome profiles ran the 0.6.1 interface and the first-lodge previews at normal speed. The script gathered ten berries, planted 12 bushes, gnawed one wood and converted whenever the batch reached seven wood. It built the lodge as soon as possible and assigned the first arrival to wood production.

| Metric | 0.6.1 interface | First-lodge previews |
| --- | ---: | ---: |
| Convert surplus clicks | 7 | 7 |
| First Gather click to first lodge | 119.3 s | 119.4 s |
| First wood to first lodge | 96.4 s | 96.0 s |
| First arrival to job assignment | 0.1 s | 0.1 s |

This comparison checked that both interfaces support the same opening. The script fixed the decisions and assigned the job as soon as an arrival appeared. A playtest with new players can show whether the previews change when people plant, convert or assign jobs.

## Opening strategies

Run `npm run test:e2e -- tests/e2e/economy`. The [Chrome tests](../tests/e2e/economy/progression.spec.ts) buy up to one bush daily, convert in batches and assign workers 6 and 12 days after each lodge. Game speed is 1 s per day. The existing Kittens Game estimates use the same field targets, assume spring and one starting field, and exclude extra bonuses and input delay. The test timings use a controlled clock and fixed arrivals.

| Bushes | Reference hut, estimated seconds | First lodge, seconds | Workshop day | Second lodge without Workshop | Second lodge with Workshop |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 122 | 162 | 199 | 311 | 295 |
| 12 | 100 | 120 | 141 | 188 | 193 |
| 20 | 114 | 109 | 122 | 152 | 158 |

The gap to first housing narrows as the Damn Beavers opening plants more bushes. At 20 bushes the tested lodge time is close to the estimated 20-field hut time, even though housing takes more conversions. The Workshop speeds up the second lodge only in the six-bush opening. With 11 Wood Piles, capacity is 1,200 wood. Compare that with the next pile (1,298 wood) and the seventh lodge (1,436 wood) to check whether expansion is possible.

### Lower spring yield trial

The [shared colony model](../simulations/model.ts) compared a spring multiplier of 1.5 with 1.0, reducing each ordinary bush's spring harvest from 9.45 to 6.30 berries per day. The first lodge cost 50 wood in both runs. Bush prices, conversion rules, starting storage, season lengths and both winter yields stayed fixed.

Each run started with one bush planted using ten hand-gathered berries. At the end of each day the colony planted at most one bush until it reached its target. After that it used Convert surplus whenever available at the daily check and built the lodge as soon as it could afford it. Times are elapsed game days, equivalent to seconds at default speed. The baseline matches the controlled browser benchmarks above.

| Ordinary bushes | First lodge at 9.45 berries/day | First lodge at 6.30 berries/day | Delay | Conversion batches, baseline → lower yield |
| ---: | ---: | ---: | ---: | ---: |
| 6 | 162 s (spring day 63) | 193 s (spring day 94) | 31 s | 50 → 50 |
| 12 | 120 s (spring day 21) | 129 s (spring day 30) | 9 s | 48 → 50 |
| 20 | 109 s (spring day 10) | 113 s (spring day 14) | 4 s | 43 → 47 |

All three colonies reached their bush targets during winter. Removing the spring bonus widened the gap between the six- and twenty-bush openings from 53 to 80 seconds. Both variants lost zero berries to full storage before the lodge under daily conversion. A player-paced trial can measure storage losses with less frequent conversions and follow food stocks into the first occupied winter.

## Winter risk

### Higher berry consumption trial

This controlled run compared the 0.6.0 rate of 8.5 with the 0.6.1 rate of 9.5 berries per beaver per game day using the [shared colony model](../simulations/model.ts). Timings are elapsed game days, equivalent to seconds at default speed. Each opening started by spending ten manually gathered berries on one bush. It then bought at most one bush per day until the target, used Convert surplus at daily checks and built the first lodge as soon as it could afford it. Starting storage limits applied throughout.

| Ordinary bushes | First lodge at 8.5 | First lodge at 9.5 | Difference |
| ---: | --- | --- | ---: |
| 12 | 120 s (spring day 21) | 120 s (spring day 21) | 0 s |
| 20 | 109 s (spring day 10) | 109 s (spring day 10) | 0 s |

The two baseline timings match the controlled browser benchmarks above. The higher rate raised the pre-lodge conversion reserve from 170 to 190 berries. Both openings still crossed the wood threshold at the same daily check.

For winter, separate colonies started on year 2, winter day 1, the first winter after settlement in these openings. Each had 1,000 loose berries and either one or two full lodges. There were no protected bushes, irrigators or extra stores. Each colony either kept all its berries or used Convert surplus once before the first winter tick. The batch left 200 berries with one lodge and 400 with two at both rates. Replacement arrivals were disabled. Results are measured at the end of the 100-day winter, before spring harvest.

| Bushes | Residents | Berries entering winter | At 8.5 berries per beaver per day | At 9.5 berries per beaver per day |
| ---: | ---: | ---: | --- | --- |
| 12 | 2 | 1,000 | 2 at 100% health, 1,000 berries | 2 at 100% health, 990 berries |
| 12 | 2 | 200 | 2 at 100% health, 390 berries | 2 at 100% health, 190 berries |
| 20 | 2 | 1,000 | 2 at 100% health, 1,000 berries | 2 at 100% health, 1,000 berries |
| 20 | 2 | 200 | 2 at 100% health, 1,000 berries | 2 at 100% health, 1,000 berries |
| 12 | 4 | 1,000 | 4 at 25% health, 0 berries | All four died on winter day 93 |
| 12 | 4 | 400 | All four died on winter day 72 | All four died on winter day 61 |
| 20 | 4 | 1,000 | 4 at 100% health, 750 berries | 4 at 100% health, 350 berries |
| 20 | 4 | 400 | 4 at 100% health, 150 berries | 4 at 67.11% health, 0 berries |

With one lodge and 12 bushes, the winter harvest balance falls from a 190-berry surplus to a 10-berry deficit. The stock left after one conversion easily covers that deficit. With two lodges and 20 bushes, the harvest shortfall rises from 250 to 650 berries. That makes keeping the starting stock consequential for residents' health. The higher rate puts most of the additional pressure on early expansion in these scenarios.

### Eight-resident winter tests

In the [second-winter tests](../tests/e2e/economy/second-winter.spec.ts), eight healthy residents eat 76 berries daily. Twenty ordinary bushes yield 31.5 per day, leaving a 4,450-berry shortfall over 100 days. Tests start with 6,000 berries and prevent replacement arrivals.

| Strategy | Edible stock after spending | Outcome |
| --- | ---: | --- |
| Keep food | 6,000 | All eight stayed healthy |
| Convert surplus | 800 | All eight died on winter day 53 |
| Protect eight bushes then convert | 850 | All eight stayed healthy with 180 berries left |

The protected colony started 11 days earlier to gather mud and gained 550 extra berries in autumn. Protected harvest left a 670-berry winter shortfall, covered by the stock that remained after conversion.

## Simulations

The browser and simulations use the same [balance values](../src/config/game.ts) and [colony tick](../src/utils/colonyTick.ts). The research opening records its sawmill target as `max`, which resolves to the run configuration’s limit of 3 levels by default. [Experiment strategies](../simulations/experiments.ts) set bush targets, spending decisions and the survival horizon. Browser debug speed and resource grants have no effect on a run. See the [development guide](development.md#game-configuration) for passing a custom configuration in code.

After [setup](../README.md#run-locally), use `npm run simulate` for both experiments or select one.

```sh
npm run simulate:progression -- --runs 10000 --seed 42
npm run simulate:survival -- --scenario harshWinter --scenario mildWinter --runs 1000 --seed 42
npm run simulate -- --scenario all --runs 1000 --seed 42
```

Omit `--scenario` to run `baseline` with the playable defaults. Repeat `--scenario` to select variants. The command includes `baseline` in every comparison. `--scenario all` runs every variant.

| Scenario | Override |
| --- | --- |
| `baseline` | Shared game settings |
| `harshWinter` | Later winter yields 20% |
| `mildWinter` | Later winter yields 35% |
| `cheaperHousing` | Lodge price ratio 1.6 |
| `expensiveStorage` | Storage price ratio 1.75 |
| `longerWinter` | Winter lasts 125 game days |

`--runs` is the number of seed pairs per experiment and scenario, divided among strategies. Within each strategy, both storage modes and every scenario use the same seed sequence. **`current` means uncapped and `storage` means playable limits** since 0.3.2.

Open `simulation-results/report.html` in a browser to see the summaries and expand the paired comparisons. `simulation-results/comparison.csv` contains the same comparisons against baseline. Delta is the mean of the per-seed differences. Milestone days use only pairs that reached the milestone in both scenarios. The corresponding `Reached` metrics compare the fraction reaching the milestone across all pairs.

Each scenario has a directory under `simulation-results/` containing `config.json`, raw CSV, summary CSV and experiment JSON. The experiment JSON records its exact configuration, seed, run count and Git commit when available. `config.json` reflects the latest invocation for that scenario. Each invocation replaces the combined HTML and comparison CSV and updates the experiment files it runs. The historical tables below use 8.5 berries per beaver per day.

### Scenario comparison

This run used commit `3146ed5` and `npm run simulate -- --scenario all --runs 10000 --seed 42`. The table averages equally across strategies in capped storage mode, with 10,000 runs per experiment and scenario.

| Scenario | Fourth lodge by year end | No deaths in the second winter | Colony emptied at least once over five winters |
| --- | ---: | ---: | ---: |
| `baseline` | 80% | 55.64% | 44.36% |
| `harshWinter` | 80% | 46.60% | 53.40% |
| `mildWinter` | 80% | 75.52% | 24.48% |
| `cheaperHousing` | 100% | 55.64% | 44.36% |
| `expensiveStorage` | 80% | 55.64% | 44.36% |
| `longerWinter` | 80% | 46.76% | 53.24% |

- **Progression.** With cheaper housing, the fourth lodge came 29.0 days earlier on average among the 8,000 pairs that reached it in both scenarios. The Housing opening rose from zero completions to all 2,000. More expensive storage delayed the fourth lodge by 1.6 days on average among completing pairs. The longer winter delayed the first lodge by 16.6 days and extended the year by 25 days. The two winter yield variants affect winters after the first year.
- **Survival.** The Prepared strategy kept the second winter death-free in 99.12% of baseline runs, 98.52% in the harsh winter and 97.00% in the longer winter. The survival experiment starts with established colonies and makes no lodge purchases, so the lodge discount has no effect in this setup.

### Baseline progression in the first year

Median day reached across 2,000 pairs per strategy. Zero dates in the CSV mean unreached and are excluded from medians.

| Strategy | Bushes | Extra berry stores | Sawmills targeted | Lodge 1 | Lodge 4 |
| --- | ---: | ---: | ---: | --- | --- |
| Farm | 28 | 0 | 0 | 119 → 119 | 279 → 291 |
| Housing | 12 | 0 | 0 | 120 → 120 | 14 completions → 0 |
| Storage | 20 | 2 | 0 | 109 → 122 | 308 → 339 |
| Research | 20 | 0 | 3 | 109 → 109 | 286 → 296 |
| Balanced | 20 | 1 | 1 | 109 → 114 | 290 → 307 |

### Baseline survival over five winters

Each strategy uses 2,500 pairs starting with 12–28 bushes and 3–5 full lodges. The historical Balanced and Prepared strategies deposited up to 2,000 berries in the former Food Store before conversion.

| Strategy | Banks / irrigators | Extra berry stores | Attempted share of surplus converted each winter | Year 2 without deaths, uncapped → capped | Ever empty, uncapped → capped |
| --- | --- | ---: | ---: | --- | --- |
| Unprepared | 0 / 0 | 0 | 100% | 11.20% → 17.68% | 88.80% → 82.32% |
| Expansion | 0–2 / 0 | 0 | 80% | 84.68% → 30.24% | 15.32% → 69.76% |
| Balanced | 0–4 / 0–1 | 1 | 50% | 98.16% → 75.52% | 1.84% → 24.48% |
| Prepared | 0–8 / 0–3 | 3 | 0% | 99.40% → 99.12% | 0.60% → 0.88% |

**Limitation** — After buying stores, colonies stopped spending wood. All capped colonies filled wood storage and converted zero berries. Repeat with regular wood spending before adjusting limits.
