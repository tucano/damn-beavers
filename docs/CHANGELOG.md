# Release history

[Player guide](../README.md) · [Roadmap](../ROADMAP.md)

## Unreleased

- Riverbank surveys take 20 worker-days and have a 20% chance of failure. On a failure, the lead Surveyor loses 25 health and the crew returns to the Job Board. Reassign Surveyors to retry from the beginning with the supplies already paid for. Existing saves preserve completion or the percentage of work already done.

## Released versions

| Version | Changes |
| --- | --- |
| 0.6.4 | Lodges, workshops, sawmills, storage buildings and earthen banks take time to build. Materials are paid up front and benefits begin on completion. Beavers eat in colony order, with full meals served first and any partial ration going to the next beaver. Hunger damage depends on the meal each beaver receives. Stamina was removed. |
| 0.6.3 | Full meals restore 0.25 health per day. Beavers below 50% health rest and resume their assignments when they recover. Stamina varies by beaver and affects hunger damage. Starvation claims at most one beaver per tick. Mud Diggers use wood when they collect mud. Irrigators spend 2 wood and 1 mud per bush to build permanent installations. Existing residents gain stamina on load. Earlier saves keep their irrigation research and assignments. |
| 0.6.2 | Removed the spring berry bonus. Ordinary bushes now produce 6.30 berries per day in spring, matching summer and autumn. Costs and winter yields stay the same. The first Lodge action shows wood progress, and Convert surplus previews the berries left and the current-season yield of one more bush. [Spring yield trial](balance.md#lower-spring-yield-trial) · [Browser comparison](balance.md#first-lodge-preview-comparison) |
| 0.6.1 | Raised daily berry consumption from 8.5 to 9.5 per beaver. The conversion reserve for one full lodge is now 190 berries. In the controlled trial, the first lodge took the same amount of time, while a second full lodge needed more food through winter. Retired the Food Store and returned existing deposits to the berry balance. Added game dates and local timestamps to colony activity and preserved purchase records in saves. [Consumption trial](balance.md#higher-berry-consumption-trial) |
| 0.6.0 | Renamed Berry Fields to Berry Bushes. This version starts a new colony and keeps older saves in their original browser storage. |
| 0.5.1 | Added JSON save import and export, grouped game controls in a menu, and added a localized About dialog. Expanded browser coverage for language switching and keyboard focus. |
| 0.5.0 | Starts a new colony on upgrade. Colony saves now use an explicit format version, and saves from earlier releases stay in their original browser storage. |
| 0.4.7 | Added a staging deployment and isolated local saves. Shared game configuration across the browser and simulations, added paired simulation reports, and simplified the stores and game utilities. |
| 0.4.6 | Consolidated the guides, generated documentation from game constants and added a CI check. Moved test suites under `tests/` and expanded browser coverage for player journeys and the colony view. |
| 0.3.2 | Added storage limits and upgrades. Older saves keep excess stock until spent. |
| 0.3.1 | Added English and Italian selection with a saved preference. |
| 0.3.0 | Raised field and bank prices, reduced later winter yields and added conversion warnings, sawmills and storage simulations. |
| 0.2.3 | Revealed actions progressively, saved discoveries and revised tooltips, panels and winter forecasts. |
| 0.2.2 | Added collapsible panels with saved preferences. |
| 0.2.1 | Grouped components by feature and consolidated guides. |
| 0.1.34 | Added the MIT license and footer links. |
| 0.1.33 | Added research, irrigation and the Food Store. |
| 0.1.32 | Added riverbank surveys and Surveyors. |
| 0.1.31 | Blocked arrivals when food is insufficient. |
| 0.1.30 | Compared planting and protection costs through day 500. |
| 0.1.29 | Previewed jobs and upgrades before purchase. |
| 0.1.28 | Added winter forecasts for current and full housing. |
| 0.1.27 | Prioritized winter planning and unlock guidance. |
| 0.1.26 | Added mud to the resource bar. |
| 0.1.25 | Separated guides, release notes and planned work. |
| 0.1.24 | Added regression tests for offline play, jobs, banks and damaged saves. |
| 0.1.23 | Reduced Workshop and field protection costs. |
| 0.1.22 | Added optional offline progress. |
| 0.1.21 | Added Mud Diggers and field protection. |
| 0.1.20 | Added the Workshop to double wood production. |
| 0.1.19 | Measured second-lodge timing and winter survival. |
| 0.1.18 | Measured the first year in Chrome. |
| 0.1.17 | Added Chrome smoke tests before deployment. |
| 0.1.16 | Indexed browser tests and separated release notes from plans. |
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
