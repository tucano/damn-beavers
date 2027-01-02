<!-- Generated from README.md.in by npm run docs:build. Edit the template. -->

# Damn Beavers

<img src="docs/assets/damn-beavers-logo.png" alt="Damn Beavers logo" width="420">

Grow a beaver colony and keep it fed through winter in this incremental game inspired by [Kittens Game](https://kittensgame.com/web/). Choose English or Italian in the game menu.

## Links

- [Play Damn Beavers](https://tucano.github.io/damn-beavers/)
- [Development version](https://tucano.github.io/damn-beavers/devel/)
- [Storybook](https://tucano.github.io/damn-beavers/storybook/)
- [Roadmap](ROADMAP.md)
- [Release history](docs/CHANGELOG.md)

## Table of contents

- [Start a colony](#start-a-colony)
- [Survive winter](#survive-winter)
- [Save and return](#save-and-return)
- [Run locally](#run-locally)
- Documentation
  - [Development, testing and deployment](docs/development.md)
  - [Balance and simulations](docs/balance.md)
  - [Game constants](docs/constants.md)
- [License](#license)

## Start a colony

1. Gather 10 berries and plant a **Berry Bush**. An ordinary bush grows 6.3 berries per day in spring, summer and autumn. Plant more as you go.
2. Use **Convert surplus** in batches to turn 100 berries into 1 wood. Below the action, check how many berries the batch leaves and how much one more bush would yield each day this season. Conversion reserves 10 days of food, which may fall short in winter. **Gnaw Wood** can spend that reserve.
3. After you make your first wood, **Build Lodge** shows your progress toward the 50 wood needed. Keep food available so beavers can move in. Assign them as Wood Gnawers on the **Job Board**.
4. Spend 25 wood on a **Workshop** to multiply Wood Gnawer output by 2 and unlock Mud Diggers. A digger uses 0.1 wood to collect 1.25 mud per day at full output. Use mud to protect bushes or survey the riverbank to unlock research.

After researching **Irrigation**, assign Irrigators to build and tend installations. Each bush takes 2 wood and 1 mud to equip once. Each worker can tend up to 3 equipped bushes. Installations stay in place if workers change jobs.

The **Riverbank Survey** takes 20 worker-days. A successful survey unlocks research. On failure, the lead Surveyor returns injured and the crew returns to the Job Board. Reassign Surveyors to start over with the supplies already paid for.

Construction is paid up front. Lodges and sawmills take 3 game days, workshops and storage buildings take 2 days, and earthen banks take 1 day. Benefits begin after completion. You can have one project of each type under construction at a time.

Hover over an action or focus it for details. Compare the third lodge’s cost (153 wood) with your starting capacity (100 wood). Buy a **Wood Pile** if needed. Excess production is lost when storage fills.

## Survive winter

Winter lasts 100 days. Each beaver eats 9.5 berries a day, so a full lodge of 2 eats 19. To feed a full lodge from harvest alone, grow **7 ordinary bushes in the opening winter, 13 in later winters, or 4 protected bushes in any winter**.

Check **Village Actions** before converting berries. Its warning covers current residents. The Lodge forecast assumes full housing.

Residents eat in colony order, one full meal at a time. Any partial ration goes to the next beaver. Residents who eat less than a full meal lose health, and starvation deaths happen one at a time. Full meals restore up to 0.25 health per game day. Below 50% health, beavers rest and keep their assignments so they can resume when they recover.

## Save and return

The game saves locally. Use one tab at a time. **Pause** before leaving to freeze time. Otherwise, after 10 seconds away, you can skip elapsed time or advance up to 400 days. Beavers still need food during catch-up.

The **Activity Log** shows the game date and local time of purchases, research and colony events. Purchases stay in the log for the life of the colony and are included in exported saves.

Open the game menu and select **Export Save** to download a versioned JSON backup. To restore it, select **Import Save**, choose the file, and confirm **Replace Colony**. The imported game resumes from the saved time. The same controls are available in the Debug Panel.

When you open or import an older save, berries from its former Food Store return to the main berry balance. Any stock above the storage limit is available to spend or eat.

If saving fails, keep the tab open, restore storage access or free space, then select **Retry save**. For a damaged save, select **Download original records** before leaving.

## Run locally

Use Node.js 24 and npm. Check [localhost:5173/damn-beavers/](http://localhost:5173/damn-beavers/) for an existing server first.

```sh
npm ci
npm run dev
```

## License

© 2026 [tucano](https://github.com/tucano) · [MIT](LICENSE) · Font licenses for [DM Sans](public/licenses/dm-sans.txt) and [Fraunces](public/licenses/fraunces.txt)

Created with the help of Gemini - Built for the Beaver Empire.
