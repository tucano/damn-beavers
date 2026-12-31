import { test, expect } from '../fixtures/game.fixture';

test('J01 @smoke Establish automatic berry production', async ({ game }) => {
  const field = game.button(/Berry Field/);
  await game.gather(9);
  await expect(field).toHaveCount(0);
  await game.gather(1);
  await field.click();
  await expect(field).toBeDisabled();
  await expect(game.stat('berry')).toHaveText('0.00');

  await game.advanceDays(1);
  await expect(game.stat('berry')).toHaveText('3.15');
  await game.gather(7);
  await expect(field).toBeDisabled();
  await game.gather(1);
  await expect(field).toContainText('Cost: 11 Berries');
});
