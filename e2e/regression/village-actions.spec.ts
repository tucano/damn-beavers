import { test, expect } from '../fixtures/game.fixture';

test.use({ expandedLayout: false });

test('Gather Berries is visible and reachable without scrolling', async ({ game, page }, info) => {
  await expect(page.getByRole('heading', { name: 'Village Actions' })).toBeVisible();
  const gather = game.button(/Gather Berries/);
  const labels = page.getByRole('banner').locator('dt');
  await expect(labels).toHaveText(['Beavers', 'Wood', 'Mud', 'Berries']);
  for (const width of [320, 360, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await labels.evaluateAll(items => items.every(item =>
      item.scrollWidth <= item.clientWidth && item.getBoundingClientRect().right <= innerWidth
    )), 'Header labels at ' + width + 'px').toBe(true);
    await expect(gather).toBeInViewport({ ratio: 1 });
    expect(await gather.evaluate(el => {
      const box = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    }), `Gather Berries at ${width}px`).toBe(true);
  }
  await gather.click();
  await expect(game.stat('berry')).toHaveText('1.00');
  await info.attach('Village Actions', { body: await page.screenshot(), contentType: 'image/png' });
});

test('restore individual panel choices after reload', async ({ game, page }) => {
  await expect(page.getByRole('main').getByRole('button', { expanded: true })).toHaveAccessibleName('Collapse Village Actions');
  await game.button(/^Collapse Village Actions$/).click();
  await expect(game.button(/Gather Berries/)).toBeHidden();
  await game.button(/^Expand Statistics$/).click();
  await page.reload();
  await expect(game.button(/^Expand Village Actions$/)).toBeVisible();
  await expect(game.stat('berry')).toBeVisible();
  await game.button(/^Expand Village Actions$/).press('Enter');
  await page.reload();
  await expect(game.button(/^Expand Activity Log$/)).toBeVisible();
  await game.gather(1);
  await expect(game.stat('berry')).toHaveText('1.00');
});
