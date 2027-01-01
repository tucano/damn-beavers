import { test, expect } from '../fixtures/game.fixture';
import { GAME_TICK_TIME } from '../../../src/config/game';

test.use({ colony: { fields: 6, lodges: 1 } });

test('J03 @smoke Assign the first arrival to produce wood', async ({ game, page }) => {
  const assign = game.button(/^Assign 1 Wood Gnawer$/);
  await expect(assign).toBeDisabled();
  // Guarantee an arrival on the first tick and no more during the work day.
  await page.evaluate(() => { Math.random = () => 0; });
  await page.clock.runFor(GAME_TICK_TIME);
  await page.evaluate(() => { Math.random = () => 0.5; });
  await expect(game.stat('beaver')).toHaveText('1');
  const worker = page.getByTestId('beaver-item-0');
  await expect(worker).toContainText('Unemployed');
  await assign.click();
  await expect(worker).toContainText('Wood Gnawer');
  await game.advanceDays(1);
  await expect(game.stat('wood')).toHaveText('0.18');
});
