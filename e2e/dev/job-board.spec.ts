import { test, expect } from '../fixtures/game.fixture';

test('housing bypass keeps jobs locked until construction and controls support keyboards', async ({ game, page }) => {
  await game.button(/^Pause$/).click();
  await expect(page.getByTestId('mud-count-header')).toHaveText('0.00');
  for (let i = 0; i < 10; i++) await game.button(/^\+ Beaver$/).click();
  await expect(game.stat('beaver')).toHaveText('10');
  for (let i = 0; i < 5; i++) await game.button(/^\+10 Wood$/).click();
  await expect(game.jobs).toHaveCount(0);
  await game.button(/Lodge/).click();
  await expect(game.jobs).toBeVisible();
  await game.button(/^Assign 5 Wood Gnawers$/).click();
  const board = page.getByRole('group', { name: 'Wood Gnawer' });
  const controls = board.getByRole('button');
  await expect(controls).toHaveCount(6);

  for (const width of [320, 390, 768, 900, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const contained = await board.evaluate(row => {
      const box = row.getBoundingClientRect();
      return Array.from(row.querySelectorAll('button')).every(button => {
        const rect = button.getBoundingClientRect();
        return rect.left >= Math.max(0, box.left) && rect.right <= Math.min(innerWidth, box.right)
          && rect.top >= box.top && rect.bottom <= box.bottom && rect.width > 0;
      });
    });
    expect(contained, 'Job controls at ' + width + 'px').toBe(true);
    await controls.first().focus();
    for (let i = 0; i < 6; i++) {
      if (i) await page.keyboard.press('Tab');
      await expect(controls.nth(i)).toBeFocused();
    }
    await page.keyboard.press('Enter');
    await expect(board).toContainText('+1.80 Wood / day');
    await game.button(/^Unassign 5 Wood Gnawers$/).click();
    await expect(board).toContainText('+0.90 Wood / day');
  }
});
