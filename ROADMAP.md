<!-- Generated from ROADMAP.md.in by npm run docs:build. Edit the template. -->

# Damn Beavers roadmap

[Playable features](README.md) · [Changelog](docs/CHANGELOG.md)

## Opening balance

- **Playtest the first-lodge previews.** Compare the old interface and the previews with new players starting fresh saves. Ask players to predict what conversion leaves and watch when they choose to plant. Record conversion clicks, time to the first lodge and time from first arrival to job assignment. If players understand the options and still spend much of the opening waiting, compare a 40-wood first lodge with the current 50-wood lodge while keeping later lodge prices and the calendar fixed. [Browser comparison](docs/balance.md#first-lodge-preview-comparison) · [Playtest setup](docs/development.md#playtests)
- **Playtest a lower spring berry yield.** Compare current and lower yields with players choosing when to plant and convert. Keep lodge prices and winter yields fixed. Record berries lost to full storage, planting and conversion decisions, time to the first lodge and food stocks at the start of the first occupied winter. [Controlled comparison](docs/balance.md#lower-spring-yield-trial)

## Winter survival

- **Extend the conversion forecast to full housing.** Show the projected food balance after conversion for both current residents and a colony with every lodge filled. Check whether players understand what the 10-day reserve covers. Watch whether they save more berries, plant or protect bushes, or postpone a second lodge. If they still spend food they meant to keep, test an optional reserve based on forecast winter needs. Track the same residents through spring to measure survival. [Winter risk](docs/balance.md#winter-risk)
- **Stagger starvation deaths.** During a food shortage, beavers die one at a time.
- **Slow health recovery.** Beavers recover health more slowly and cannot work while their health is below 50%.

## Colony expansion

- **Playtest housing, protection and research choices.** Follow new players from their first Workshop to their first earthen bank or Riverbank Survey. Compare spending on a second lodge, assigning a Mud Digger to protect bushes, and pursuing Irrigation or the River Sawmill when each is available. Preview the next cost and expected benefit where players make each choice. Record time to the next lodge, worker-days diverted from wood and winter food balance. [Opening strategies](docs/balance.md#opening-strategies) · [Playtest setup](docs/development.md#playtests)
- **Restore a path past six lodges.** At 11 Wood Piles, capacity is 1,200 wood. The next pile costs 1,298 and the seventh lodge costs 1,436. Compare larger capacity gains for later piles with slower growth in pile prices. Verify that players can reach the seventh lodge through normal purchases and that storage still shapes the opening. Repeat the survival simulations with regular wood spending to keep berry conversion available. [Opening strategies](docs/balance.md#opening-strategies) · [Simulation limitations](docs/balance.md#baseline-survival-over-five-winters)
- **Add resource costs to jobs.** Mud Diggers consume a small amount of wood while digging. Irrigators spend wood and mud to build irrigation works.
- **Add construction time.** Buildings provide their benefits once construction finishes.
- **Make exploration longer and riskier.** Explorations take longer and can fail. The exploring beaver returns injured after a failed expedition.

## Ideas for later

- Try seasonal floods or droughts with advance warning.
- Add a story milestone for the first river project.
- Explore dams, turbines, trade, environmental effects and prestige.
