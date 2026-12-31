import { test, expect } from '../fixtures/game.fixture';

test('J05 @smoke Return to a paused colony and resume production', async ({ game, page }) => {
  await game.button(/^Pause$/).click();
  await game.gather(11);
  await game.button(/Berry Field/).click();
  await page.reload();
  const resume = game.button(/^Resume$/);
  await expect(resume).toBeVisible();
  await game.advanceDays(2);
  await expect(game.button(/Berry Field/)).toBeDisabled();
  await expect(game.stat('berry')).toHaveText('1.00');
  await resume.click();
  await game.advanceDays(1);
  await expect(game.stat('berry')).toHaveText('4.15');
});
