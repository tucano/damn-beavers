# Storage comparison · 0.3.0

Version 0.3.2 adopted the capped rules. The [simulator](../simulations/model.ts) retains the original labels `current` for the uncapped baseline and `storage` for the playable limits. Both modes use the game's [tick engine](../src/utils/colonyTick.ts). Purchases and assignments follow [scripted strategies](../simulations/experiments.ts).

## Run locally

Use Node.js 24 and `npm ci`. No browser or save is required.

```sh
npm run simulate
npm run simulate:progression -- --runs 10000 --seed 42
npm run simulate:survival -- --runs 10000 --seed 42
```

The first command runs both experiments with the defaults shown. Each divides 10,000 pairs across strategies. Each pair shares starting conditions and arrival rolls by tick. Strategies reuse seeds starting at 42. Each run replaces its raw CSV, summary CSV and JSON settings with results in `simulation-results/`. Match rows by strategy and seed. Dates of zero mean unreached. Percentiles exclude missing dates and report sample counts.

## Assumptions

| Building | Initial capacity and gain per purchase | First cost in wood |
| --- | ---: | ---: |
| Berry Store | 1,000 | 10 |
| Wood Pile | 100 | 15 |
| Mud Pit | 25 | 10 |
| Library | 50 | 25 |

Each price grows by ×1.5, rounded up. Overflow is lost after meals and work each tick. Conversions respect free wood space. The Food Store is separate. Neither experiment requires a Mud Pit or Library, so their prices remain untested.

## Progression · 400 days

Median elapsed days in 2,000 pairs per strategy. Each cell shows uncapped → capped. Buy one field per day when affordable until the target. Convert in installments, expand wood capacity for larger lodges and assign workers daily. Workshop follows lodge one except in Housing, where it follows lodge two.

| Strategy | Fields | Extra berry stores | Sawmills targeted | Lodge 1 | Lodge 4 |
| --- | ---: | ---: | ---: | --- | --- |
| Farm | 28 | 0 | 0 | 119 → 119 | 279 → 291 |
| Housing | 12 | 0 | 0 | 120 → 120 | 14 completions → 0 |
| Storage | 20 | 2 | 0 | 109 → 122 | 308 → 339 |
| Research | 20 | 0 | 3 | 109 → 109 | 286 → 296 |
| Balanced | 20 | 1 | 1 | 109 → 114 | 290 → 307 |

All other groups reached lodge four in every run. Balanced colonies lost 4,124 berries on average to overflow. The CSV also records daily production at year end and days without purchases before lodge four. A day without purchases can still include work or conversions.

## Survival · five winters

Start in Year 1 spring with 12–28 fields, 3–5 full lodges, Workshop and completed survey. Sample fields, lodges, banks and irrigators uniformly over integer ranges. Banks and research are already available. Buy berry stores from worker production. Deposit up to 2,000 before conversion in Balanced and Prepared. Other workers produce wood. Keep the same housing and field count through Year 6 winter.

| Strategy | Banks / irrigators | Extra berry stores | Attempted share of surplus converted each winter | Year 2 without deaths, uncapped → capped | Ever empty, uncapped → capped |
| --- | --- | ---: | ---: | --- | --- |
| Unprepared | 0 / 0 | 0 | 100% | 11.20% → 17.68% | 88.80% → 82.32% |
| Expansion | 0–2 / 0 | 0 | 80% | 84.68% → 30.24% | 15.32% → 69.76% |
| Balanced | 0–4 / 0–1 | 1 | 50% | 98.16% → 75.52% | 1.84% → 24.48% |
| Prepared | 0–8 / 0–3 | 3 | 0% | 99.40% → 99.12% | 0.60% → 0.88% |

Each row covers 2,500 pairs. Empty colonies can repopulate. Spring health counts dead residents as zero. Recovery tracks the original winter residents at full health by spring end.

**Interpretation.** Caps make preparation matter, but the survival policies stop spending wood after buying stores. All capped colonies filled wood storage and converted zero berries. This protected some unprepared colonies. Repeat with ongoing wood purchases before tuning limits. The percentages describe these scenarios only.
