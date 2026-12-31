import type { Page } from '@playwright/test';
import { test, expect, type Game } from '../fixtures/game.fixture';
import { GAME_TICK_TIME, TICKS_PER_DAY } from '../../src/config/game';

async function start(game: Game, page: Page, target: number, first: number) {
  const field = game.button(/Berry Field/);
  const batch = game.button(/Convert surplus/);
  await game.gather(10);
  await field.click();
  let fields = 1;
  let day = 0;
  while (fields < target && day < first) {
    day++;
    await game.advanceDays(1);
    if (await field.isEnabled()) {
      await field.click();
      fields++;
    }
  }
  expect(fields).toBe(target);
  await game.advanceDays(first - day - 1);
  if (await batch.count()) await expect(batch).toContainText(/\+[0-4]?\d Wood/);
  await game.advanceDays(1);
  await expect(batch).toContainText('+50 Wood');
  await batch.click();
  await game.button(/Lodge/).click();
  await expect(game.jobs).toBeVisible();

  await fillLodge(game, page);
}

async function fillLodge(game: Game, page: Page) {
  // Fix each arrival at the end of day six after the previous milestone.
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => { Math.random = () => 0.5; });
    await page.clock.runFor((6 * TICKS_PER_DAY - 1) * GAME_TICK_TIME);
    await page.evaluate(() => { Math.random = () => 0; });
    await page.clock.runFor(GAME_TICK_TIME);
    await game.button(/^Assign 1 Wood Gnawer$/).click();
  }
  await page.evaluate(() => { Math.random = () => 0.5; });
}

test('first year with twenty fields and one batch conversion', async ({ game, page }) => {
  await start(game, page, 20, 103);
  await game.advanceDays(400 - 115);
  await expect(game.stat('berry')).toHaveText('38893.65');
  await expect(game.stat('wood')).toHaveText('103.68');
  for (const i of [0, 1]) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
  await game.button(/^Pause$/).click();
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(game.stat('berry')).toHaveText('38893.65');
  await expect(game.stat('wood')).toHaveText('103.68');
});

for (const [fields, first, second] of [[6, 162, 306], [12, 118, 186], [20, 103, 146]]) {
  test('second lodge and next winter with ' + fields + ' fields', async ({ game, page }) => {
    await start(game, page, fields, first);
    await game.advanceDays(second - first - 12 - 1);
    const batch = game.button(/Convert surplus/);
    expect(await availableWood(game)).toBeLessThan(87);
    await game.advanceDays(1);
    expect(await availableWood(game)).toBeGreaterThanOrEqual(87);
    await batch.click();
    await game.button(/Lodge/).click();
    await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 2/);
    await fillLodge(game, page);
    await game.advanceDays(400 - second - 12);
    await expect(game.stat('beaver')).toHaveText('4');
    // No replacement arrivals. Count the original residents who survive winter.
    await game.advanceDays(100);
    await expect(game.stat('beaver')).toHaveText(fields === 6 ? '0' : '4');
    if (fields > 6) {
      for (let i = 0; i < 4; i++) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
    }
  });
}

async function availableWood(game: Game) {
  const batch = await game.button(/Convert surplus/).innerText();
  const units = Number(batch.match(/\+(\d+)/)![1]);
  return units + await game.balance('wood');
}

for (const [fields, first, workshop, second, plantingCost] of [
  [6, 162, 198, 291, 123], [12, 118, 139, 190, 244], [20, 103, 116, 152, 611],
]) {
  for (const strategy of ['plant', 'protect']) {
    test(strategy + ' after the Workshop with ' + fields + ' fields', async ({ game, page }) => {
      await start(game, page, fields, first);
      await game.advanceDays(workshop - first - 13);
      expect(await availableWood(game)).toBeLessThan(25);
      await game.advanceDays(1);
      await game.button(/Convert surplus/).click();
      await game.button(/Build Workshop/).click();
      await game.advanceDays(second - workshop - 1);
      expect(await availableWood(game)).toBeLessThan(87);
      await game.advanceDays(1);
      await game.button(/Convert surplus/).click();
      await game.button(/Lodge/).click();
      await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 2/);
      await fillLodge(game, page);
      await game.advanceDays(390 - second - 12);
      const balance = (id: string) => game.balance(id);
      const berries = await balance('berry');
      const wood = await balance('wood');
      if (strategy === 'plant') {
        for (let i = 0; i < 5; i++) await game.button(/Berry Field/).click();
        await game.advanceDays(10);
      } else {
        await game.button(/^Unassign 1 Wood Gnawer$/).click();
        await game.button(/^Assign 1 Mud Digger$/).click();
        await game.advanceDays(10);
        for (let i = 0; i < 5; i++) await game.button(/Protect Field/).click();
        await game.button(/^Unassign 1 Mud Digger$/).click();
        await game.button(/^Assign 1 Wood Gnawer$/).click();
      }
      await game.advanceDays(100);
      await expect(game.stat('beaver')).toHaveText('4');
      const cost = strategy === 'plant' ? plantingCost : 0;
      const autumn = (fields + (strategy === 'plant' ? 5 : 0)) * 6.3 - 34;
      const winter = (fields + 5) * 3.15 - 34;
      expect(await balance('berry')).toBeCloseTo(berries + autumn * 10 + winter * 100 - cost);
      expect(await balance('wood')).toBeCloseTo(wood + 110 * 1.44 - (strategy === 'plant' ? 0 : 3.6));
    });
  }
}
