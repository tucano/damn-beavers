import { test, expect } from '../fixtures/game.fixture';
import { WINTER_DAYS } from '../../../src/config/game';

test.use({ colony: { berries: 22, fields: 5, lodges: 1, residents: ['Ash', 'Fir'] } });

test('J04 Feed a full lodge through winter', async ({ game, page }) => {
  await game.button(/Berry Field/).click();
  await expect(game.stat('berry')).toHaveText('0.00');
  await game.advanceDays(WINTER_DAYS);
  await expect(page.getByText('Year 1 - Spring - Day 1', { exact: true })).toBeVisible();
  await expect(game.stat('berry')).toHaveText(/^<?190[.]00$/);
  for (const [index, name] of ['Ash', 'Fir'].entries()) {
    const resident = page.getByTestId('beaver-item-' + index);
    await expect(resident).toContainText(name);
    await expect(resident).toContainText('100%');
  }
});
