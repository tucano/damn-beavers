import { test, expect } from '../fixtures/game.fixture';

test.use({ colony: { lodges: 1, berries: 3170, fields: 6, residents: ['Ash', 'Fir'] } });

test('build a workshop once and keep its boost on reload', async ({ game, page }) => {
  const workshop = game.button(/Build Workshop/);
  await expect(workshop).toBeDisabled();
  await game.button(/Convert surplus/).click();
  await workshop.click();
  await expect(game.stat('wood')).toHaveText('0.00');
  await game.button(/^Assign all Wood Gnawers$/).click();
  await page.reload();
  await expect(page.getByText(/Workshop built/)).toBeVisible();
  await expect(workshop).toHaveCount(0);
  await expect(page.getByText('+0.72 Wood / day')).toBeVisible();
  await game.advanceDays(1);
  await expect(game.stat('wood')).toHaveText('0.72');
});
