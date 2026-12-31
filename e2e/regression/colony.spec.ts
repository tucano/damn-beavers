import { test, expect, saveKey } from '../fixtures/game.fixture';
import { GAME_TICK_TIME } from '../../src/config/game';

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(key => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem('mud-storage', JSON.stringify({ state: { mud: 37 }, version: 0 }));
    }
  }, saveKey);
});

test('grow a colony from legacy storage and preserve jobs and legacy mud on reload', async ({ game, page }) => {
  const mud = page.getByTestId('mud-count-header');
  const pause = game.button(/^Pause$/);
  const resume = game.button(/^Resume$/);
  await expect(game.jobs).toHaveCount(0);
  await expect(mud).toHaveText('37.00');
  await expect(game.button(/Berry Field/)).toHaveCount(0);
  await expect(game.button(/Lodge/)).toHaveCount(0);
  await pause.click();
  await game.gather(80);
  for (let i = 0; i < 6; i++) await game.button(/Berry Field/).click();
  await expect(game.button(/Berry Field/)).toBeDisabled();
  await expect(game.stat('berry')).toHaveText('1.00');
  await resume.click();
  await game.advanceDays(200);
  await pause.click();
  await expect(game.stat('berry')).toHaveText('7561.00');

  const single = game.button(/Gnaw Wood/);
  const batch = game.button(/Convert surplus/);
  await single.click();
  await expect(game.stat('wood')).toHaveText('1.00');
  await expect(batch).toContainText('+72 Wood');
  await batch.click();
  await expect(game.stat('berry')).toHaveText('261.00');
  await expect(game.stat('wood')).toHaveText('73.00');
  await expect(batch).toBeDisabled();
  await expect(single).toBeEnabled();
  await expect(game.jobs).toHaveCount(0);
  await game.button(/Lodge/).click();
  await expect(game.jobs).toBeVisible();
  await expect(game.stat('beaver')).toHaveText('0');
  const assign = game.button(/^Assign 1 Wood Gnawer$/);
  await expect(assign).toBeDisabled();
  await expect(mud).toHaveText('37.00');
  await expect(game.stat('wood')).toHaveText('23.00');
  await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 1/);

  await resume.click();
  await page.evaluate(() => { Math.random = () => 0; });
  await page.clock.runFor(GAME_TICK_TIME);
  await page.evaluate(() => { Math.random = () => 0.5; });
  await pause.click();
  await assign.click();
  await expect(page.getByTestId('beaver-item-0')).toContainText('Wood Gnawer');
  await resume.click();
  await game.advanceDays(1);
  await pause.click();
  await expect(game.stat('wood')).toHaveText('23.18');
  const berries = await game.stat('berry').innerText();
  await page.reload();
  await expect(resume).toBeVisible();
  await game.advanceDays(2);
  await expect(game.stat('berry')).toHaveText(berries);
  await expect(game.stat('wood')).toHaveText('23.18');
  await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 1/);
  await expect(game.jobs).toBeVisible();
  await expect(mud).toHaveText('37.00');
  await expect(game.button(/^Unassign 1 Wood Gnawer$/)).toBeEnabled();
  const savedMud = await page.evaluate(key => {
    const snapshot = JSON.parse(localStorage.getItem(key)!);
    return JSON.parse(snapshot['mud-storage']).state.mud;
  }, saveKey);
  expect(savedMud).toBe(37);
});
