import { test, expect } from '../fixtures/game.fixture';

// J05 — Can the player leave a colony paused and pick up where they stopped?
// Buying a field while paused leaves one berry and a source of passive
// income. Any harvest before Resume would reveal an unintended restart.
test('J05 @smoke Return to a paused colony and resume production', async ({ game, page }) => {
  await game.button(/^Pause$/).click();
  await game.gather(11);
  await game.button(/Berry Field/).click();
  await page.reload();
  const resume = game.button(/^Resume$/);
  await expect(resume).toBeVisible();

  // advanceDays moves the browser clock. The saved pause must still
  // prevent the game clock from ticking across both days.
  await game.advanceDays(2);
  await expect(game.button(/Berry Field/)).toBeDisabled();
  await expect(game.stat('berry')).toHaveText('1.00');

  // Only the first running day contributes a harvest (1 + 3.15).
  await resume.click();
  await game.advanceDays(1);
  await expect(game.stat('berry')).toHaveText('4.15');
});
