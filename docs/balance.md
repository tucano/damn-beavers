<!-- Generated from balance.md.in by npm run docs:build. Edit the template. -->

# Balance and simulations

[Player guide](../README.md) · [Rates and costs](constants.md) · [Test setup](development.md#checks)

## Opening strategies

Run `npm run test:e2e -- tests/e2e/economy`. The [Chrome tests](../tests/e2e/economy/progression.spec.ts) buy up to one field daily, convert in batches and assign workers 6 and 12 days after each lodge. Game speed is 1 s per day. The [Kittens Game](https://kittensgame.com/web/) estimates assume spring, one starting field and no bonuses or input delay.

| Fields | Reference hut, estimated seconds | First lodge, seconds | Workshop day | Second lodge without Workshop | Second lodge with Workshop |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 122 | 162 | 198 | 307 | 292 |
| 12 | 100 | 120 | 141 | 187 | 192 |
| 20 | 114 | 109 | 122 | 152 | 158 |

The Workshop speeds up the second lodge only in the six-field opening. With 11 Wood Piles, capacity is 1,200 wood. Compare that with the next pile (1,298 wood) and the seventh lodge (1,436 wood) to check whether expansion is possible.

## Winter risk

In the [second-winter tests](../tests/e2e/economy/second-winter.spec.ts), eight healthy residents eat 68 berries daily. Twenty ordinary fields yield 31.5 per day, leaving a 3,650-berry shortfall over 100 days. Tests start with 6,000 berries and prevent replacement arrivals.

| Strategy | Edible stock after spending | Outcome |
| --- | ---: | --- |
| Keep food | 6,000 | All eight stayed healthy |
| Convert surplus | 700 | All eight died on winter day 57 |
| Deposit 2,000 then convert | 2,700 | All eight reached spring at 30.15% health |
| Protect eight fields then convert | 738 | All eight stayed healthy with 868 berries left |

The protected colony started 11 days earlier to gather mud and gained 638 extra berries in autumn.

## Simulations

The browser and simulations use the same [balance values](../src/config/game.ts) and [colony tick](../src/utils/colonyTick.ts). The research opening records its sawmill target as `max`, which resolves to the run configuration’s limit of 3 levels by default. [Experiment strategies](../simulations/experiments.ts) set field targets, spending decisions and the survival horizon. Browser debug speed and resource grants have no effect on a run. See the [development guide](development.md#game-configuration) for passing a custom configuration in code.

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

Each scenario has a directory under `simulation-results/` containing `config.json`, raw CSV, summary CSV and experiment JSON. The experiment JSON records its exact configuration, seed, run count and Git commit when available. `config.json` reflects the latest invocation for that scenario. Each invocation replaces the combined HTML and comparison CSV and updates the experiment files it runs. The tables below record earlier baseline runs.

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

| Strategy | Fields | Extra berry stores | Sawmills targeted | Lodge 1 | Lodge 4 |
| --- | ---: | ---: | ---: | --- | --- |
| Farm | 28 | 0 | 0 | 119 → 119 | 279 → 291 |
| Housing | 12 | 0 | 0 | 120 → 120 | 14 completions → 0 |
| Storage | 20 | 2 | 0 | 109 → 122 | 308 → 339 |
| Research | 20 | 0 | 3 | 109 → 109 | 286 → 296 |
| Balanced | 20 | 1 | 1 | 109 → 114 | 290 → 307 |

### Baseline survival over five winters

Each strategy uses 2,500 pairs starting with 12–28 fields and 3–5 full lodges. Balanced and Prepared deposit up to 2,000 berries before conversion.

| Strategy | Banks / irrigators | Extra berry stores | Attempted share of surplus converted each winter | Year 2 without deaths, uncapped → capped | Ever empty, uncapped → capped |
| --- | --- | ---: | ---: | --- | --- |
| Unprepared | 0 / 0 | 0 | 100% | 11.20% → 17.68% | 88.80% → 82.32% |
| Expansion | 0–2 / 0 | 0 | 80% | 84.68% → 30.24% | 15.32% → 69.76% |
| Balanced | 0–4 / 0–1 | 1 | 50% | 98.16% → 75.52% | 1.84% → 24.48% |
| Prepared | 0–8 / 0–3 | 3 | 0% | 99.40% → 99.12% | 0.60% → 0.88% |

**Limitation** — After buying stores, colonies stopped spending wood. All capped colonies filled wood storage and converted zero berries. Repeat with regular wood spending before adjusting limits.
