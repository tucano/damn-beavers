<!-- Generated from ROADMAP.md.in by npm run docs:build. Edit the template. -->

# Damn Beavers roadmap

[Playable features](README.md) · [Changelog](docs/CHANGELOG.md)

## Gameplay priorities

1. **Rework health and starvation.** During a food shortage, stagger deaths so beavers die one at a time. Slow health recovery and prevent beavers from working below 50% health.
2. **Add resource costs to jobs.** Mud Diggers consume a small amount of wood while digging. Irrigators spend wood and mud to build irrigation works.
3. **Add construction time.** Buildings provide their benefits once construction finishes.
4. **Make exploration longer and riskier.** Explorations take longer and can fail. The exploring beaver returns injured after a failed expedition.

## Balance and playtests after the gameplay changes

- **Review the opening.** Playtest the first-lodge previews and the spring yield introduced in 0.6.2. Record planting and conversion decisions, losses to full storage, time to the first lodge and time from first arrival to assignment. If players understand the options and still spend much of the opening waiting, compare a 40-wood first lodge with the current 50-wood lodge while keeping later lodge prices and the calendar fixed. [Spring yield trial](docs/balance.md#lower-spring-yield-trial) · [Playtest setup](docs/development.md#playtests)
- **Compare housing, protection and research.** Follow players from their first Workshop through their first earthen bank or Riverbank Survey. Compare a second lodge, bush protection and investment in Irrigation or the River Sawmill. Preview costs and benefits where players make each choice. Measure time to the next lodge, worker-days diverted from wood and the colony's food balance. [Opening strategies](docs/balance.md#opening-strategies)
- **Restore a path past six lodges.** At 11 Wood Piles, capacity is 1,200 wood. The next pile costs 1,298 and the seventh lodge costs 1,436. Compare larger capacity gains for later piles with slower growth in pile prices. Verify that normal purchases can reach the seventh lodge and check how each option affects early storage decisions. Include regular wood spending when repeating the balance runs. [Simulation limitations](docs/balance.md#baseline-survival-over-five-winters)

## Ideas for later

- Try seasonal floods or droughts with advance warning.
- Add a story milestone for the first river project.
- Explore dams, turbines, trade, environmental effects and prestige.
