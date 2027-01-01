# Damn Beavers release history

For playable rules see the [player guide](../README.md). The [roadmap](../ROADMAP.md) covers proposed changes.

## 0.4.5 — unified Storybook command

Run `npm run storybook` to open the full colony scene and access the isolated visual previews and UI component catalog from the sidebar.

## 0.4.4 — colony visuals preview

Preview the full colony scene or inspect animated beavers, seasonal backdrops and river effects individually in Storybook. Switch seasons, vary the beaver population, toggle layers and pause motion from Controls.

## 0.4.3 — drifting foam and riverbed caustics

Move the foam painted into all four seasonal panoramas along the river bends. Add a shifting network of underwater light across the riverbed, with brighter caustics in the shallows.

## 0.4.2 — animated river

Animate underwater caustics, surface current and reflections within the river in every season. Seasons vary the water's current speed and the color and brightness of the reflections. Pausing the game or enabling reduced motion freezes the water effects.

## 0.4.1 — animated beavers and seasonal landscapes

Show one moving beaver sprite on the banks per resident. The panorama follows the game calendar through winter, spring, summer and autumn. Pausing the game or enabling reduced motion keeps the beavers still.

## 0.4.0 — colony landscape

Show a full-width riverbank panorama with wooded hills at the top of the dashboard, above the Debug Panel in development. The scene keeps its proportions on phones and desktops, with space for future building and beaver sprites.

## 0.3.2 — resource storage

Add Berry Stores, Wood Piles, Mud Pits and Libraries using the [simulated capacities](simulations.md). The header and storage panel show limits. Conversions and withdrawals respect free space. Existing saves retain excess resources until spent.

## 0.3.1 — language selection and Italian

Switch between English and Italian in the footer, including on offline return. The game remembers the selection separately from colony saves. Existing activity messages, dates, resource counters and tooltips follow the selected language.

## 0.3.0 — winter, production and simulations

Increase field and bank prices exponentially. Ordinary fields produce 25% of normal yield in winters from Year 2 onward. Show the reserve needed for current residents before conversion and flag harsher winters on offline return. Add three River Sawmill levels after surveying. Existing colonies keep their banks and start with no sawmill upgrades. See [Chrome measurements](balance.md).

Add [paired simulations](simulations.md) for progression and five winters. Resource caps remain experimental.

## 0.2.3 — progressive interface and Debug Panel

Reveal Village Actions when their requirements are first met, then retain disabled controls with their costs. Remember discoveries in colony saves and clear them on Reset All. Show Wood and Mud in the header only with positive balances.

Start all available panels expanded and preserve saved collapse choices. Hide Your Beavers while the colony is empty. Put the development-only Debug Panel in a full-width row below the header, with embedded Statistics and a collapsible, scrollable Game Constants table. Keep Activity Log scrollable.

Keep Village Actions buttons compact and put extra details in tooltips available on hover or keyboard focus. Label owned lodges and housing capacity explicitly in the Lodge tooltip. Replace the Lodge countdown forecast with a stable daily winter food comparison for full housing.

## 0.2.2 — collapsible panels

Each panel can be collapsed independently. Only Village Actions starts expanded. Reloading restores your choices, and Reset All restores the initial layout.

## 0.2.1 — project organization

Grouped React components by feature, added component tests and consolidated the project guides under `docs/`.

## 0.1.34 — MIT license and footer

Add the MIT license with copyright attributed to tucano. Link the author, bundled license and current package version from the dashboard and return screen.

## 0.1.33 — research, irrigation and storage

Complete the survey to unlock Researchers. Spend Science on irrigation and a protected Food Store in either order. Include both in forecasts and offline meals.

## 0.1.32 — riverbank survey

Fund a survey with wood and mud. Assign Surveyors, pause work by reassigning them and recover the workforce automatically on completion.

## 0.1.31 — arrivals during hunger

Skip the arrival roll after an incomplete meal or when the next harvest and stocks cannot feed one more resident. Show the reason in Statistics.

## 0.1.30 — field choices

Compare planting with winter protection and show the remaining digging time and wood trade-off. Exercise both strategies through day 500.

## 0.1.29 — purchase previews

Preview the Job Board and Workshop before the first lodge and explain the role of Mud Diggers before buying the Workshop.

## 0.1.28 — winter forecast

Show winter food needs for current residents and a fully occupied next lodge, counting partial days and protected fields.

## 0.1.27 — roadmap priorities

Moved completed playtest findings into their release entries. Ranked winter planning, unlock guidance and field choices ahead of the proposed Engineering Era.

## 0.1.26 — Mud in the resource bar

Show Mud between Wood and Berries from the first day. Keep legacy balances visible and update the counter as workers dig and players protect fields.

## 0.1.25 — documentation guide

Separate player rules, development, release history and future work. Collect opening benchmarks in [balance notes](balance.md) and visual assets in the [design guide](design.md).

## 0.1.24 — progression regression tests

Cover offline choices, job changes, field protection and restoration of damaged project records in Vitest.

## 0.1.23 — Wood Era balance

Reduced the Workshop price from 30 to 25 wood and field protection from 10 to 2.5 mud. Kept the first lodge at 50 wood after [comparing opening times](balance.md#opening-strategies) with Kittens Game. Building the Workshop first brought the second lodge forward by 15 days with six fields and delayed it by four to six days with larger farms.

## 0.1.22 — returning to the colony

Offer a choice to simulate elapsed time or skip it. Resolve the decision once per absence and preserve paused and legacy saves.

## 0.1.21 — earthen banks

Assign Mud Diggers after building the Workshop. Spend mud to preserve summer yields on individual fields in winter.

## 0.1.20 — Workshop

Unlock Riverbank Projects with the first lodge. Invest 30 wood to double Wood Gnawer output. Reset All clears the upgrade.

## 0.1.19 — second lodge benchmarks

Measured second-lodge purchases on days 306, 186 and 146 with 6, 12 and 20 fields respectively. The [winter survival check](balance.md#winter-risk) tracked the original four residents through day 500.

## 0.1.18 — first-year playtest

Replayed the first 400 days with one batch conversion and two controlled arrivals in production Chrome. The [20-field opening](balance.md#first-year-baseline) reached housing on day 103.

## 0.1.17 — deployment smoke tests

Run four Chrome journeys against the freshly built bundle before publishing. Retain the report for seven days on failure.

## 0.1.16 — documentation

Separated release history from upcoming work and indexed the [browser suite](browser-tests.md) by project.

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
