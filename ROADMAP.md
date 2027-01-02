<!-- Generated from ROADMAP.md.in by npm run docs:build. Edit the template. -->

# Damn Beavers roadmap

[Playable features](README.md) · [Release history](docs/CHANGELOG.md)

## Proposed next steps

1. **Make progress toward the first lodge visible.** Prototype a wood counter on the Lodge action as soon as the player makes their first wood. Near Convert surplus, show the berries left after conversion and preview the current-season yield of one more bush. In the timed opening, the player spent about 91 seconds between first wood and first lodge. Compare the current interface with the prototype in fresh saves. Record conversion clicks, time to lodge and time from first arrival to job assignment. If players understand the options and still spend much of the opening waiting, test a 40-wood first lodge against the current 50-wood opening, holding later lodge prices and the calendar fixed for that comparison. [Timed openings](docs/balance.md#observed-browser-playthroughs) · [Playtest setup](docs/development.md#playtests)
2. **Make the first occupied winter easier to plan for.** Add a preview beside Convert surplus showing the forecast food balance after conversion, with the expected deficit for current residents and the risk if all lodges fill. Check whether players understand what the 10-day reserve covers and can choose between keeping berries, using the Food Store and protecting bushes. If players still convert food they intended to keep, prototype an optional reserve based on forecast winter needs. Track original residents through spring so new arrivals cannot hide deaths. [Winter risk](docs/balance.md#winter-risk)

   Compare the current 8.5 berries per beaver per day with 9 and 9.5 in the first winter after settlement. At 9.5, a full lodge with 12 ordinary bushes changes from a 190-berry harvest surplus to a 10-berry deficit over the winter, before counting starting stock. Repeat with 20 bushes and with two full lodges to see how much the result depends on planting and expansion. Record stock spent over winter, resident health and time to the first lodge, since higher daily consumption also raises the conversion reserve before settlers arrive. [Rates and costs](docs/constants.md) · [Timed opening](docs/balance.md#observed-browser-playthroughs)

3. **Test the choice between housing, protection and research.** Watch new players from their first Workshop through their first earthen bank or Riverbank Survey. Compare spending on a second lodge, assigning a Mud Digger to protect bushes, and pursuing Irrigation or the River Sawmill when each is available. Preview the next cost and expected benefit where players make that choice. Record time to the next lodge, worker-days diverted from wood and winter food balance. [Opening strategies](docs/balance.md#opening-strategies) · [Playtest setup](docs/development.md#playtests)
4. **Restore a path past six lodges.** At 11 Wood Piles, capacity is 1,200 wood. The next pile costs 1,298 and the seventh lodge costs 1,436. Compare later piles with larger capacity gains against slower growth in pile prices. Check that the normal purchase sequence can reach the seventh lodge and that storage still shapes the earlier openings. Repeat the survival simulations with regular wood spending so full wood storage does not shut off berry conversion. [Opening strategies](docs/balance.md#opening-strategies) · [Simulation limitations](docs/balance.md#baseline-survival-over-five-winters)

## Ideas for later

- Try seasonal floods or droughts with advance warning.
- Add a story milestone for the first river project.
- Explore dams, turbines, trade, environmental effects and prestige.
