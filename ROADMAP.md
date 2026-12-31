# Damn Beavers roadmap

[Playable rules](README.md) · [Completed work](CHANGELOG.md) · [Balance measurements](docs/balance.md)

## Next — help players prepare for winter

**First recommendation** — Show how many berries the colony will need for winter before the player buys another lodge. In the [second-lodge trials](docs/balance.md#winter-risk), all four residents died with six ordinary fields and no replacements. All four survived with twelve. A ten-day reserve can make expansion look safer than it is.

| Priority | Proposed change | How to check it |
| --- | --- | --- |
| 1 | Show winter surplus or shortfall in Statistics. Preview a fully occupied colony on the next Lodge button. Label that scenario explicitly because arrivals are random. | At the start of winter, four residents and six ordinary fields need 1,510 stored berries for 100 days. Protecting five of those fields covers demand. Check the last winter day and both partial and full housing. |
| 2 | Explain the next unlock where the player makes the purchase. Let the Lodge preview mention jobs and the Workshop. Let the Workshop preview connect Mud Diggers to field protection. | Give new players the [first three journey goals](docs/journeys/README.md) without instructions. Record time to first field, lodge, assignment and protected field. Note where they hesitate and whether they understand the Mud counter. |
| 3 | Compare the cost of protecting a field with planting another. Show the difference in winter yield and the wood forgone while digging. | Replay the 6-, 12- and 20-field openings through day 500 with both strategies. Compare food remaining, lost work and survival. |

## Wood Era — decisions to test

- [ ] **Food reserve.** Keep the first lodge price fixed. Compare the ten-day reserve with an optional winter reserve. Measure purchases blocked, winter losses and whether single conversions still give players enough control.
- [ ] **Housing price.** Keep the reserve fixed. Test a lower first price only if new players stall before accessing jobs. Track time to first assignment and survival after the second lodge.
- [ ] **Arrivals during shortages.** Compare current arrivals with suspending arrivals during incomplete meals. Include a colony that recovers in spring. Count deaths and replacements separately so a full roster cannot hide losses.

## Engineering Era — proposed progression

In Kittens Game, the [Library](https://kittensgame.com/web/js/buildings.js) opens research. [Calendar leads to Agriculture](https://kittensgame.com/web/js/science.js), which unlocks both the Farmer and the Barn. The useful pattern is a discovery that changes what workers can do and what the colony can build.

1. **Prototype one river project.** After the Workshop, offer a survey of the riverbank that costs wood, mud and worker time. Compare completing it with saving for another lodge.
2. **Give the survey a practical payoff.** Test a choice between assigning a worker to tend irrigation channels and constructing a food store. Measure whether each option helps a different opening survive winter.
3. **Decide on research and storage.** Expand to a Science resource and research tree only if the survey creates a useful choice. Before adding storage limits, verify that players can still afford the first lodge and that existing saves keep their balances.
4. **Introduce seasonal events and milestones.** Prototype Spring Flood or Dry Season with visible duration, effects and a way to prepare. Tie narrative milestones to the first successful river project.

## Industrial Era — longer-term ideas

- Explore dams, turbines and water-powered sawmills once labor and wood have competing uses.
- Test river trade when neighboring colonies can exchange meaningful surpluses.
- Evaluate environmental consequences and prestige after repeat play has distinct strategies.
