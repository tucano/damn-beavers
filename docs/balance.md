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

After [setup](../README.md#run-locally), run `npm run simulate` for both experiments or select one.

```sh
npm run simulate:progression -- --runs 10000 --seed 42
npm run simulate:survival -- --runs 10000 --seed 42
```

Each run overwrites its CSV and JSON files in `simulation-results/`. Match [strategies](../simulations/experiments.ts) by seed. Each pair shares arrival rolls. **`current` means uncapped and `storage` means playable limits** since 0.3.2. Tables show uncapped → capped.

### First year

Median day reached across 2,000 pairs per strategy. Zero dates in the CSV mean unreached and are excluded from medians.

| Strategy | Fields | Extra berry stores | Sawmills targeted | Lodge 1 | Lodge 4 |
| --- | ---: | ---: | ---: | --- | --- |
| Farm | 28 | 0 | 0 | 119 → 119 | 279 → 291 |
| Housing | 12 | 0 | 0 | 120 → 120 | 14 completions → 0 |
| Storage | 20 | 2 | 0 | 109 → 122 | 308 → 339 |
| Research | 20 | 0 | 3 | 109 → 109 | 286 → 296 |
| Balanced | 20 | 1 | 1 | 109 → 114 | 290 → 307 |

### Five winters

Each strategy uses 2,500 pairs starting with 12–28 fields and 3–5 full lodges. Balanced and Prepared deposit up to 2,000 berries before conversion.

| Strategy | Banks / irrigators | Extra berry stores | Attempted share of surplus converted each winter | Year 2 without deaths, uncapped → capped | Ever empty, uncapped → capped |
| --- | --- | ---: | ---: | --- | --- |
| Unprepared | 0 / 0 | 0 | 100% | 11.20% → 17.68% | 88.80% → 82.32% |
| Expansion | 0–2 / 0 | 0 | 80% | 84.68% → 30.24% | 15.32% → 69.76% |
| Balanced | 0–4 / 0–1 | 1 | 50% | 98.16% → 75.52% | 1.84% → 24.48% |
| Prepared | 0–8 / 0–3 | 3 | 0% | 99.40% → 99.12% | 0.60% → 0.88% |

**Limitation** — After buying stores, colonies stopped spending wood. All capped colonies filled wood storage and converted zero berries. Repeat with regular wood spending before adjusting limits.
