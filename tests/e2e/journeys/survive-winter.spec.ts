import { test, expect } from '../fixtures/game.fixture';
import { WINTER_DAYS } from '../../../src/config/game';

// J04 — Is it safe to spend the last 26 berries on a seventh bush?
// Ash and Fir eat 19 berries per day. In the opening winter, six bushes
// yield 18.90 per day and seven yield 22.05, enough to start without reserves.
test.use({ colony: { berries: 26, bushes: 6, lodges: 1, residents: ['Ash', 'Fir'] } });

test('J04 Feed a full lodge through winter', async ({ game, page }) => {
  await game.button(/Berry Bush/).click();
  await expect(game.stat('berry')).toHaveText('0.00');
  await game.advanceDays(WINTER_DAYS);
  await expect(page.getByText('Year 1 - Spring - Day 1', { exact: true })).toBeVisible();

  // 100 days × 3.05 surplus. The UI prefixes "<" when the underlying
  // balance falls just below the displayed whole number after rounding.
  await expect(game.stat('berry')).toHaveText(/^<?305[.]00$/);

  // A replacement could hide a death if we checked only the population.
  for (const [index, name] of ['Ash', 'Fir'].entries()) {
    const resident = page.getByTestId('beaver-item-' + index);
    await expect(resident).toContainText(name);
    await expect(resident).toContainText('100%');
  }
});
