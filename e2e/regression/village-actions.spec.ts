import { test, expect } from '../fixtures/game.fixture';

test('Gather Berries is visible and reachable without scrolling', async ({ game, page }, info) => {
  await expect(page.getByRole('heading', { name: 'Village Actions' })).toBeVisible();
  if (info.project.name === 'development') await game.button(/^Collapse Debug Panel$/).click();
  const gather = game.button(/Gather Berries/);
  const labels = page.getByRole('banner').locator('dt');
  await expect(labels).toHaveText(['Berries']);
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
  await expect(page.getByRole('main').getByRole('button', { expanded: true })).toHaveCount(test.info().project.name === 'development' ? 3 : 2);
  await game.button(/^Collapse Village Actions$/).click();
  await expect(game.button(/Gather Berries/)).toBeHidden();
  await game.button(/^Collapse Activity Log$/).click();
  await page.reload();
  await expect(game.button(/^Expand Village Actions$/)).toBeVisible();
  await expect(game.stat('berry')).toBeVisible();
  await game.button(/^Expand Village Actions$/).press('Enter');
  await page.reload();
  await expect(game.button(/^Expand Activity Log$/)).toBeVisible();
  await game.gather(1);
  await expect(game.stat('berry')).toHaveText('1.00');
});

test.describe('berry conversion availability', () => {
  test.use({ colony: { berries: 270 } });

  test('keeps discovered conversions visible across spending and reloads', async ({ game, page }) => {
    await game.button(/^Pause$/).click();
    await game.button(/Convert surplus/).click();
    await expect(game.stat('berry')).toHaveText('170.00');
    await expect(game.button(/Convert surplus/)).toBeDisabled();
    await game.button(/Gnaw Wood/).click();
    await expect(game.stat('berry')).toHaveText('70.00');
    await expect(game.button(/Gnaw Wood/)).toBeDisabled();
    await page.reload();
    await expect(game.button(/Gnaw Wood/)).toBeDisabled();
    await game.gather(30);
    await expect(game.button(/Gnaw Wood/)).toBeEnabled();
    await expect(game.button(/Convert surplus/)).toBeDisabled();
  });
});

test.describe('lodge planning', () => {
  test.use({ colony: { berries: 200 } });

  test('labels owned lodges and keeps the empty colony food preview stable', async ({ game, page }) => {
    await game.button(/Gnaw Wood/).click();
    const lodge = game.button(/Build Lodge/);
    await expect(lodge).toHaveAccessibleDescription(/Owned: 0/);
    await expect(lodge).toHaveAccessibleDescription(/Adds 2 housing places.*Total capacity after building: 2/);
    await expect(lodge).toHaveAccessibleDescription(/If all 2 housing places are filled/);
    await expect(lodge).toHaveAccessibleDescription(/Daily shortfall: 17.00 berries/);
    const tooltip = page.getByRole('group', { name: 'Build Lodge details' }).locator('[role=tooltip]');
    await expect(lodge).not.toContainText('Owned:');
    await page.getByRole('group', { name: 'Build Lodge details' }).focus();
    await expect(tooltip).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
    const before = await tooltip.textContent();
    await game.advanceDays(50);
    await game.gather(1);
    expect(await tooltip.textContent()).toBe(before);
    await game.button(/Berry Field/).click();
    await expect(lodge).toHaveAccessibleDescription(/Daily shortfall: 13.85 berries/);
  });
});
