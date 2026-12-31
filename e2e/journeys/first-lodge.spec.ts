import { test, expect } from '../fixtures/game.fixture';

test.use({ colony: { berries: 5170, fields: 6 } });

test('J02 @smoke Turn surplus into a first lodge', async ({ game, page }) => {
  const lodge = game.button(/Lodge/);
  await expect(lodge).toBeDisabled();
  await expect(lodge).toContainText('Unlocks the Job Board and Workshop');
  await game.button(/Convert surplus/).click();
  await expect(game.stat('berry')).toHaveText('170.00');
  await expect(game.stat('wood')).toHaveText('50.00');
  await expect(game.jobs).toHaveCount(0);

  await lodge.click();
  await expect(lodge).not.toContainText('Unlocks');
  await expect(game.button(/Build Workshop/)).toContainText('Unlocks Mud Diggers');
  await expect(game.stat('wood')).toHaveText('0.00');
  await expect(page.getByTestId('housing-capacity-stats')).toHaveText('2');
  await expect(game.jobs).toBeVisible();

  await page.reload();
  await expect(game.stat('lodge')).toHaveText('1');
  await expect(game.jobs).toBeVisible();
});
