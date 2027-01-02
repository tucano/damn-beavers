import { test, expect } from '../fixtures/game.fixture';
import { GAME_TICK_TIME } from '../../../src/config/game';

// J03 — Can the player tell that a new arrival still needs a job?
// Seven bushes cover a full lodge in the first winter, so food shortages
// won't block arrivals while we check the transition from idle to working.
test.use({ colony: { bushes: 7, lodges: 1 } });

test('J03 @smoke Assign the first arrival to produce wood', async ({ game, page }) => {
  const assign = game.button(/^Assign 1 Wood Gnawer$/);
  await expect(assign).toBeDisabled();

  // Force one arrival, then suppress further arrivals to isolate one worker's
  // output. The first tick precedes assignment and earns no wood.
  await page.evaluate(() => { Math.random = () => 0; });
  await page.clock.runFor(GAME_TICK_TIME);
  await page.evaluate(() => { Math.random = () => 0.5; });
  await expect(game.stat('beaver')).toHaveText('1');
  const worker = page.getByTestId('beaver-item-0');
  await expect(worker).toContainText('Unemployed');
  await assign.click();
  await expect(worker).toContainText('Wood Gnawer');

  // A full day of work at the base rate, before the Workshop upgrade.
  await game.advanceDays(1);
  await expect(game.stat('wood')).toHaveText('0.18');
});
