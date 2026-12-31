import { test, expect } from '../fixtures/game.fixture';

test('Activity Log scrolls to older messages without expanding the page', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('log-storage', JSON.stringify({
      version: 0,
      state: {
        logs: Array.from({ length: 50 }, (_, index) => ({
          id: String(index), message: 'Colony event ' + index, type: 'info', timestamp: Date.now() - index * 1000,
        })),
      },
    }));
  });
  await page.goto('./');
  const log = page.getByRole('region', { name: 'Activity messages' });
  await expect(log).toBeVisible();
  await log.scrollIntoViewIfNeeded();
  expect(await log.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  await log.evaluate(element => { element.scrollTop = element.scrollHeight; });
  expect(await log.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await expect(log.getByText('Colony event 49', { exact: true })).toBeInViewport();
});
