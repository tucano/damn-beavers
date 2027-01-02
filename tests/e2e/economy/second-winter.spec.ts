import { DEFAULT_GAME_CONFIG } from '../../../src/config/game';
import { test, expect } from '../fixtures/game.fixture';

const residents = ['Ash', 'Fir', 'Oak', 'Elm', 'Yew', 'Pine', 'Alder', 'Hazel'];
test.use({ colony: { days: 400, buildings: { berries: 5 }, bushes: 20, berries: 6000, lodges: 4, residents, surveyed: true } });

for (const strategy of ['save', 'convert']) {
  test('second winter with eight residents: ' + strategy, async ({ game, page }) => {
    // Replacements must not mask the loss of the original residents.
    await page.evaluate(() => { Math.random = () => 0.5; });
    await expect(page.getByText(/Reserve needed/)).toContainText('4450.00');
    await expect(page.getByText(/3650\.00 short/)).toBeVisible();
    if (strategy === 'convert') {
      await game.button(/Convert surplus/).click();
      await game.advanceDays(37);
      await expect(game.stat('beaver')).toHaveText('8');
      await game.advanceDays(2);
      await expect(game.stat('beaver')).toHaveText('4');
      await game.advanceDays(61);
      await expect(game.stat('beaver')).toHaveText('3');
      return;
    }
    await game.advanceDays(100);
    await expect(game.stat('beaver')).toHaveText('8');
    for (const [i, name] of residents.entries()) {
      const row = page.getByTestId('beaver-item-' + i);
      await expect(row).toContainText(name);
      await expect(row).toContainText('100%');
    }
  });
}

test.describe('autumn preparations', () => {
  test.use({ colony: { days: 381, buildings: { berries: 6, mud: 4 }, bushes: 20, berries: 6000, wood: 10, lodges: 4, residents, surveyed: true } });

  test('eight banks and remaining stock cover winter meals after conversion', async ({ game, page }) => {
    await expect(page.getByText(/Next winter/)).toContainText('100 days');
    await game.button(/^Assign all Mud Diggers$/).click();
    await game.advanceDays(11);
    await game.button(/^Unassign all Mud Diggers$/).click();
    expect(await game.balance('wood')).toBeCloseTo(1.2);
    const protect = game.button(/Protect Bush/);
    await expect(protect).toContainText('+4.725');
    for (let i = 0; i < 8; i++) {
      await protect.click();
      await game.advanceDays(DEFAULT_GAME_CONFIG.RIVERBANK_BUILD_DAYS);
    }
    await expect(game.stat('mud')).toHaveText('3.75');
    await expect(protect).toBeDisabled();
    await expect(page.getByText(/Reserve needed/)).toContainText('670.00');
    await game.button(/Convert surplus/).click();
    await game.advanceDays(100);
    expect(await game.balance('berry')).toBeCloseTo(180);
    await expect(game.stat('beaver')).toHaveText('8');
    await expect(page.getByTestId('beaver-item-7')).toContainText('100%');
  });
});
