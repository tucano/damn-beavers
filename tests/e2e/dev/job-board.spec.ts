import { DEFAULT_GAME_CONFIG, LODGE_BASE_COST_WOOD } from '../../../src/config/game';
import { DEBUG_WOOD } from '../../../src/config/runtime';
import { test, expect } from '../fixtures/game.fixture';

test('housing bypass keeps jobs locked until construction and controls support keyboards', async ({ game, page }) => {
  await game.button(/^Pause$/).click();
  await expect(page.getByRole('heading', { name: 'Your Beavers' })).toHaveCount(0);
  await expect(page.getByTestId('mud-count-header')).toHaveCount(0);
  for (let i = 0; i < 10; i++) await game.button(/^\+ Beaver$/).click();
  await expect(game.stat('beaver')).toHaveText('10');
  for (let i = 0; i < Math.ceil(LODGE_BASE_COST_WOOD / DEBUG_WOOD); i++) await game.button(new RegExp(`^\\+${DEBUG_WOOD} Wood$`)).click();
  await expect(game.jobs).toHaveCount(0);
  await game.button(/Lodge/).click();
  await expect(game.jobs).toHaveCount(0);
  await game.button(/^Resume$/).click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.LODGE_BUILD_DAYS);
  await game.button(/^Pause$/).click();
  await expect(game.jobs).toBeVisible();
  const controlsPanel = page.getByRole('heading', { name: 'Debug Panel' }).locator('..').locator('..');
  await expect(page.getByRole('main').locator('figure + section')).toHaveCount(1);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const panel = await controlsPanel.boundingBox();
    const actions = await page.getByRole('heading', { name: 'Village Actions' }).locator('..').locator('..').boundingBox();
    expect(panel).not.toBeNull();
    expect(actions).not.toBeNull();
    expect(panel!.y + panel!.height).toBeLessThan(actions!.y);
    expect(panel!.width).toBeGreaterThanOrEqual(actions!.width);
  }
  await expect(page.getByRole('heading', { name: 'Your Beavers' })).toBeVisible();
  await expect(game.button(/^Collapse Job Board$/)).toBeVisible();
  await expect(game.button(/^Collapse Riverbank Projects$/)).toBeVisible();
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

test('Game Constants opens a bounded scrollable table inside Debug Panel', async ({ game, page }) => {
  await expect(game.button(/^Collapse Debug Panel$/)).toBeVisible();
  const table = page.getByRole('table', { name: 'Game Constants' });
  await expect(table).toBeHidden();
  await page.getByText('Game Constants', { exact: true }).click();
  await expect(table).toBeVisible();
  const region = page.getByRole('region', { name: 'Game Constants' });
  expect(await region.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  await page.getByText('Game Constants', { exact: true }).click();
  await expect(table).toBeHidden();
});
