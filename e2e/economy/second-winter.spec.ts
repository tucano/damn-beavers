import { test, expect } from '../fixtures/game.fixture';

const residents = ['Ash', 'Fir', 'Oak', 'Elm', 'Yew', 'Pine', 'Alder', 'Hazel'];
test.use({ colony: { days: 400, buildings: { berries: 5 }, fields: 20, berries: 6000, lodges: 4, residents, foodStore: true } });

for (const strategy of ['save', 'convert', 'deposit']) {
  test('second winter with eight residents: ' + strategy, async ({ game, page }) => {
    // Replacements must not mask the loss of the original residents.
    await page.evaluate(() => { Math.random = () => 0.5; });
    await expect(page.getByText(/Reserve needed/)).toContainText('3650.00');
    await expect(page.getByText(/After conversion/)).toContainText('2950.00 short');
    if (strategy === 'deposit') {
      await game.button(/Store up to/).click();
      await expect(page.getByText(/After conversion/)).toContainText('950.00 short');
    }
    if (strategy !== 'save') await game.button(/Convert surplus/).click();
    if (strategy === 'convert') {
      await game.advanceDays(56);
      await expect(game.stat('beaver')).toHaveText('8');
      await game.advanceDays(1);
      await expect(game.stat('beaver')).toHaveText('0');
      return;
    }
    await game.advanceDays(100);
    await expect(game.stat('beaver')).toHaveText('8');
    for (const [i, name] of residents.entries()) {
      const row = page.getByTestId('beaver-item-' + i);
      await expect(row).toContainText(name);
      await expect(row).toContainText(strategy === 'save' ? '100%' : '30.15%');
    }
  });
}

test.describe('autumn preparations', () => {
  test.use({ colony: { days: 389, buildings: { berries: 6, mud: 4 }, fields: 20, berries: 6000, lodges: 4, residents, foodStore: true } });

  test('eight banks cover winter meals even after conversion', async ({ game, page }) => {
    await expect(page.getByText(/Next winter/)).toContainText('100 days');
    await game.button(/^Assign all Mud Diggers$/).click();
    await game.advanceDays(11);
    await game.button(/^Unassign all Mud Diggers$/).click();
    const protect = game.button(/Protect Field/);
    await expect(protect).toContainText('+4.725');
    for (let i = 0; i < 8; i++) await protect.click();
    await expect(game.stat('mud')).toHaveText('3.75');
    await expect(protect).toBeDisabled();
    await expect(page.getByText(/Reserve needed/)).toHaveCount(0);
    await game.button(/Convert surplus/).click();
    await game.advanceDays(100);
    expect(await game.balance('berry')).toBeCloseTo(868);
    await expect(game.stat('beaver')).toHaveText('8');
    await expect(page.getByTestId('beaver-item-7')).toContainText('100%');
  });
});
