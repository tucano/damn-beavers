import { DEFAULT_GAME_CONFIG } from '../../../src/config/game';
import { test, expect } from '../fixtures/game.fixture';

// J02 — Can the player predict how much food will remain after funding a lodge?
// Even before anyone moves in, conversion reserves 2 × 9.5 × 10 = 190 berries.
// The remaining 800 buy exactly the 8 wood missing from the first lodge.
test.use({ colony: { berries: 990, wood: 42, bushes: 6 } });

test('J02 @smoke Turn surplus into a first lodge', async ({ game, page }) => {
  const lodge = game.button(/Lodge/);
  await expect(lodge).toBeDisabled();
  await game.button(/Convert surplus/).click();
  await expect(game.stat('berry')).toHaveText('190.00');
  await expect(game.stat('wood')).toHaveText('50.00');
  await expect(lodge).toHaveAccessibleDescription(/Unlocks the Job Board and Workshop/);
  await expect(game.jobs).toHaveCount(0);

  // The first purchase turns the unlock preview into usable controls.
  // Later lodges add housing, so their tooltip should drop the preview.
  await lodge.click();
  await expect(lodge).toContainText('Under construction');
  await expect(game.jobs).toHaveCount(0);
  await page.reload();
  await expect(lodge).toContainText('Under construction');
  await game.advanceDays(DEFAULT_GAME_CONFIG.LODGE_BUILD_DAYS);
  await expect(lodge).not.toHaveAccessibleDescription(/Unlocks/);
  await expect(game.button(/Build Workshop/)).toContainText('Unlocks Mud Diggers');
  await expect(game.stat('wood')).toHaveCount(0);
  await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Adds 2 housing places/);
  await expect(game.jobs).toBeVisible();

  await page.reload();
  await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 1/);
  await expect(game.jobs).toBeVisible();
});
