<!-- Generated from ROADMAP.md.in by npm run docs:build. Edit the template. -->

# Damn Beavers roadmap

[Playable features](README.md) · [Release history](docs/CHANGELOG.md)

## Proposed next steps

1. **Playtest the first-lodge previews.** The game now shows progress toward the first lodge, the berry stock left after conversion and the current-season yield of one more bush. Both scripted openings took about 119 seconds and seven conversion clicks to reach the lodge. Compare the two interfaces with new players starting fresh saves. Record conversion clicks, time to lodge and time from first arrival to job assignment. Ask players to predict what conversion leaves and watch when they choose to plant. If they understand those options and still spend much of the opening waiting, test a 40-wood first lodge against the current 50-wood opening, holding later lodge prices and the calendar fixed. [Browser comparison](docs/balance.md#first-lodge-preview-comparison) · [Playtest setup](docs/development.md#playtests)

   **Check whether spring yields are too high.** One ordinary bush produces 9.45 berries a day in spring, 6.30 in summer and autumn, 3.15 in the first winter and 1.575 in later winters. Compare the current spring yield with a lower spring yield at the same lodge prices and winter yields. Record berries lost to full storage, when players plant or convert, time to first lodge and how much food reaches the first occupied winter. [Game constants](docs/constants.md)
2. **Make the first occupied winter easier to plan for.** Add a preview beside Convert surplus showing the forecast food balance after conversion, with the expected deficit for current residents and the risk if all lodges fill. Check whether players understand what the 10-day reserve covers and can choose between keeping berries and protecting bushes. If players still convert food they intended to keep, prototype an optional reserve based on forecast winter needs. Track original residents through spring so new arrivals cannot hide deaths. [Winter risk](docs/balance.md#winter-risk)

   Version 0.6.1 raises consumption to 9.5 berries per beaver per day. In the controlled trial, this preserved first-lodge timings but increased the cost of feeding a second full lodge through winter. Watch whether players put off the second lodge, plant more bushes or keep more berries for winter. [Consumption trial](docs/balance.md#higher-berry-consumption-trial)

3. **Test the choice between housing, protection and research.** Watch new players from their first Workshop through their first earthen bank or Riverbank Survey. Compare spending on a second lodge, assigning a Mud Digger to protect bushes, and pursuing Irrigation or the River Sawmill when each is available. Preview the next cost and expected benefit where players make that choice. Record time to the next lodge, worker-days diverted from wood and winter food balance. [Opening strategies](docs/balance.md#opening-strategies) · [Playtest setup](docs/development.md#playtests)
4. **Restore a path past six lodges.** At 11 Wood Piles, capacity is 1,200 wood. The next pile costs 1,298 and the seventh lodge costs 1,436. Compare later piles with larger capacity gains against slower growth in pile prices. Check that the normal purchase sequence can reach the seventh lodge and that storage still shapes the earlier openings. Repeat the survival simulations with regular wood spending so full wood storage does not shut off berry conversion. [Opening strategies](docs/balance.md#opening-strategies) · [Simulation limitations](docs/balance.md#baseline-survival-over-five-winters)

## Proposed gameplay changes

- **Stagger starvation deaths.** During a food shortage, beavers die one at a time.
- **Slow health recovery.** Beavers recover health more slowly and cannot work while their health is below 50%.
- **Add resource costs to jobs.** Mud Diggers consume a small amount of wood while digging. Irrigators spend wood and mud to build irrigation works.
- **Add construction time.** Buildings take time to complete and provide their benefits once construction finishes.
- **Make exploration longer and riskier.** Explorations take longer and can fail. The exploring beaver returns injured after a failed expedition.

## Ideas for later

- Try seasonal floods or droughts with advance warning.
- Add a story milestone for the first river project.
- Explore dams, turbines, trade, environmental effects and prestige.
