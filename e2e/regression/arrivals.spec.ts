import { test, expect } from '../fixtures/game.fixture';

test.use({ colony: { lodges: 1, residents: ['Ash'], fields: 2, berries: 100 } });

test('arrivals wait for enough food and resume in spring', async ({ game, page }) => {
  await page.evaluate(() => { Math.random = () => 0.5; });
  await game.advanceDays(50);
  await page.evaluate(() => { Math.random = () => 0; });
  if (test.info().project.name === 'development') {
    await expect(page.getByText(/Arrivals paused/)).toBeVisible();
  }
  await game.advanceDays(50);
  await expect(game.stat('beaver')).toHaveText('1');
  await expect(page.getByText(/Arrivals paused/)).toHaveCount(0);
  await game.advanceDays(1);
  await expect(game.stat('beaver')).toHaveText('2');
});
