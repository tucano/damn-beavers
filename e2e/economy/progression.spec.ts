import { test, expect } from '../fixtures/game.fixture';
import { GAME_TICK_TIME, TICKS_PER_DAY } from '../../src/config/game';

test('first year with twenty fields and one batch conversion', async ({ game, page }) => {
  const field = game.button(/Berry Field/);
  const batch = game.button(/Convert surplus/);
  await game.gather(10);
  await field.click();
  let fields = 1;
  for (let day = 1; day <= 26; day++) {
    await game.advanceDays(1);
    if (await field.isEnabled()) {
      await field.click();
      fields++;
    }
  }
  expect(fields).toBe(20);
  await game.advanceDays(102 - 26);
  await expect(batch).not.toContainText('+50 Wood');
  await game.advanceDays(1);
  await expect(batch).toContainText('+50 Wood');
  await batch.click();
  await game.button(/Lodge/).click();
  await expect(game.jobs).toBeVisible();

  // Fix each arrival at the end of day six after the previous milestone.
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => { Math.random = () => 0.5; });
    await page.clock.runFor((6 * TICKS_PER_DAY - 1) * GAME_TICK_TIME);
    await page.evaluate(() => { Math.random = () => 0; });
    await page.clock.runFor(GAME_TICK_TIME);
    await game.button(/^Assign 1 Wood Gnawer$/).click();
  }
  await game.advanceDays(400 - 115);
  await expect(game.stat('berry')).toHaveText('38893.65');
  await expect(game.stat('wood')).toHaveText('103.68');
  for (const i of [0, 1]) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
  await game.button(/^Pause$/).click();
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(game.stat('berry')).toHaveText('38893.65');
  await expect(game.stat('wood')).toHaveText('103.68');
});
