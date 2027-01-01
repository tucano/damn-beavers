import { test, expect } from '../fixtures/game.fixture';

test.use({ colony: { fields: 1 } });

for (const choice of ['advance', 'skip', 'paused']) {
  test('return after an hour away: ' + choice, async ({ game, page }) => {
    await game.advanceDays(1);
    if (choice === 'paused') await game.button(/^Pause$/).click();
    // Move wall time without running any timers in the closing tab.
    await page.clock.setSystemTime(new Date('2026-01-01T11:00:06Z'));
    await page.reload();
    if (choice !== 'paused') {
      await expect(page.getByText(/From Year 2, unprotected fields yield 25%/)).toBeVisible();
      await expect(game.button(/^Advance 400 days$/)).toBeVisible();
      await expect(game.button(/Gather Berries/)).toHaveCount(0);
      await game.button(choice === 'advance' ? /^Advance 400 days$/ : /Skip elapsed time/).click();
    } else {
      await expect(game.button(/^Resume$/)).toBeVisible();
    }
    const balance = choice === 'advance' ? '2521.58' : '3.15';
    await expect(game.stat('berry')).toHaveText(balance);
    await page.reload();
    await expect(game.stat('berry')).toHaveText(balance);
    await expect(page.getByText('Welcome back')).toHaveCount(0);
  });
}
