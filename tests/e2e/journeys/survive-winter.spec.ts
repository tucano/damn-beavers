import { test, expect } from '../fixtures/game.fixture';
import { WINTER_DAYS } from '../../../src/config/game';

// J04 — Is it safe to spend the last 22 berries on a sixth field?
// Ash and Fir eat 17 berries per day. In the first winter, five fields
// yield 15.75 per day and six yield 18.90, enough to start with no reserves.
test.use({ colony: { berries: 22, fields: 5, lodges: 1, residents: ['Ash', 'Fir'] } });

test('J04 Feed a full lodge through winter', async ({ game, page }) => {
  await game.button(/Berry Field/).click();
  await expect(game.stat('berry')).toHaveText('0.00');
  await game.advanceDays(WINTER_DAYS);
  await expect(page.getByText('Year 1 - Spring - Day 1', { exact: true })).toBeVisible();

  // 100 days × 1.90 surplus. The UI prefixes "<" when the underlying
  // balance falls just below the displayed whole number after rounding.
  await expect(game.stat('berry')).toHaveText(/^<?190[.]00$/);

  // A replacement could hide a death if we checked only the population.
  for (const [index, name] of ['Ash', 'Fir'].entries()) {
    const resident = page.getByTestId('beaver-item-' + index);
    await expect(resident).toContainText(name);
    await expect(resident).toContainText('100%');
  }
});
