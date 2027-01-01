import { test, expect } from '../fixtures/game.fixture';

test.describe('resource storage', () => {
  test.use({ colony: { berries: 1000, wood: 99.5, fields: 6, lodges: 1, foodStore: true } });

  test('buys all four upgrades and retains prices across reload', async ({ game, page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await expect(game.button(/Gather Berries/)).toBeDisabled();
    await expect(game.button(/Gnaw Wood/)).toBeDisabled();
    const pile = game.button(/^Wood Pile/);
    await pile.click();
    await expect(pile).toContainText('23 Wood');
    await game.button(/^Berry Store/).click();
    await game.button(/^Mud Pit/).click();
    await game.button(/^Library/).click();
    await expect(game.stat('wood')).toHaveText('39.50');
    await game.button(/Gather Berries/).click();
    await page.reload();
    await expect(game.stat('berry')).toHaveText('1001.00');
    await expect(pile).toContainText('23 Wood');
    await expect(game.button(/^Berry Store/)).toContainText('15 Wood');
    await expect(game.button(/^Mud Pit/)).toContainText('15 Wood');
    await expect(game.button(/^Library/)).toContainText('38 Wood');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('withdraws only the amount that fits and keeps the remaining deposit', async ({ game, page }) => {
    await page.evaluate(() => { Math.random = () => 0.5; });
    await game.button(/Store up to/).click();
    await game.advanceDays(7);
    await game.button(/^Withdraw 867[.]70/).click();
    await expect(game.stat('berry')).toHaveText('1000.00');
    await expect(page.getByText(/Food Store · 132[.]30/)).toBeVisible();
    await game.button(/^Berry Store/).click();
    await game.button(/^Withdraw all/).click();
    await expect(game.stat('berry')).toHaveText('1132.30');
  });
});

test.describe('conversion with limited space', () => {
  test.use({ colony: { berries: 1000, wood: 98.5 } });
  test('takes only whole wood that fits', async ({ game }) => {
    const batch = game.button(/Convert surplus/);
    await expect(batch).toContainText('+1 Wood');
    await batch.click();
    await expect(game.stat('berry')).toHaveText('900.00');
    await expect(game.stat('wood')).toHaveText('99.50');
    await expect(batch).toBeDisabled();
    await expect(game.button(/Gnaw Wood/)).toBeDisabled();
  });
});

test.describe('last affordable wood pile', () => {
  test.use({ colony: { lodges: 6, wood: 1200, buildings: { wood: 11 } } });
  test('explains why wood capacity cannot fund lodge seven', async ({ game }) => {
    await expect(game.button(/^Wood Pile/)).toContainText('1298 Wood');
    await expect(game.button(/^Wood Pile/)).toBeDisabled();
    await expect(game.button(/^Build Lodge/)).toContainText('Wood storage is at its maximum');
  });
});
