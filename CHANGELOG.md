# Damn Beavers release history

See the [roadmap](ROADMAP.md) for experiments and future work.

## 0.1.26 — Mud in the resource bar

Show Mud between Wood and Berries from the first day. Keep legacy balances visible and update the counter as workers dig and players protect fields.

## 0.1.25 — documentation guide

Separate player rules, development, release history and future work. Collect opening benchmarks in [balance notes](docs/balance.md) and visual assets in the [design guide](docs/design.md).

## 0.1.24 — progression regression tests

Cover offline choices, job changes, field protection and restoration of damaged project records in Vitest.

## 0.1.23 — Wood Era balance

Reduce the Workshop price from 30 to 25 wood and the cost per protected field from 10 to 2.5 mud. Compare direct expansion with Workshop-first openings in Chrome.

## 0.1.22 — returning to the colony

Offer a choice to simulate elapsed time or skip it. Resolve the decision once per absence and preserve paused and legacy saves.

## 0.1.21 — earthen banks

Assign Mud Diggers after building the Workshop. Spend mud to preserve summer yields on individual fields in winter.

## 0.1.20 — Workshop

Unlock Riverbank Projects with the first lodge. Invest 30 wood to double Wood Gnawer output. Reset All clears the upgrade.

## 0.1.19 — second lodge benchmarks

Compare three opening strategies through day 500, including the first four residents’ winter survival.

## 0.1.18 — first-year playtest

Replay the first 400 days with one batch conversion and two controlled arrivals in production Chrome.

## 0.1.17 — deployment smoke tests

Run four Chrome journeys against the freshly built bundle before publishing. Retain the report for seven days on failure.

## 0.1.16 — documentation

Separated release history from upcoming work and indexed the [browser suite](e2e/README.md) by project.

## Earlier releases

| Version | Changes |
| --- | --- |
| 0.1.15 | Migrated the remaining browser checks to Playwright and retired the standalone scripts. |
| 0.1.14 | Added shared checks for branding, hunger and action visibility across both builds. |
| 0.1.13 | Documented five player journeys and automated them in production Chrome. |
| 0.1.12 | Restored health on full rations and added recovery feedback. |
| 0.1.11 | Shared food shortages equally and scaled damage to the missing ration. |
| 0.1.10 | Introduced batch conversion with a protected food reserve. |
| 0.1.9 | Revealed the Job Board with the first lodge and hid unused mud balances. |
| 0.1.8 | Added the beaver favicon and density-specific WebP logos. |
| 0.1.7 | Separated calendar and colony resets, added confirmation and removed duplicate deployment builds. |
| 0.1.6 | Put Village Actions first on phones and added yield, housing and shortage previews. |
| 0.1.5 | Shared building prices between controls and stores and clarified fractional balances. |
| 0.1.4 | Improved keyboard access and narrow layouts. Added 100× development speed. |
| 0.1.3 | Added exclusive tab ownership, atomic snapshots, recovery downloads and retryable save errors. |
| 0.1.2 | Unified live ticks and day jumps, added seasonal food forecasts, revised winter survival and introduced CI checks. |

See the [original development notes](NOTES.md) for early prototypes.
