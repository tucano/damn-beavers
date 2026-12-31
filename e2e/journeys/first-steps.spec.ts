import { test, expect } from '../fixtures/game.fixture';

test('J01 @smoke Establish automatic berry production', async ({ game }) => {
  const field = game.button(/Berry Field/);
  await game.gather(9);
  await expect(field).toBeDisabled();
  await game.gather(1);
  await field.click();
  await expect(game.stat('berry-field')).toHaveText('1');
  await expect(game.stat('berry')).toHaveText('0.00');
  await expect(field).toContainText('Cost: 11 Berries');

  await game.advanceDays(1);
  await expect(game.stat('berry')).toHaveText('3.15');
});
