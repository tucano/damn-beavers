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
  await expect(batch).toContainText(target === 6 ? '+50 Wood' : '+51 Wood');
  await batch.click();
  await game.button(/Lodge/).click();
  await expect(game.jobs).toBeVisible();
  expect(await game.balance('wood')).toBe(target === 6 ? 0 : 1);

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
  await start(game, page, 20, 109);
  await game.advanceDays(400 - 121);
  await expect(game.stat('berry')).toHaveText('37817.75');
  await expect(game.stat('wood')).toHaveText('102.52');
  for (const i of [0, 1]) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
  await game.button(/^Pause$/).click();
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(game.stat('berry')).toHaveText('37817.75');
  await expect(game.stat('wood')).toHaveText('102.52');
});

for (const [fields, first, second] of [[6, 162, 307], [12, 120, 187], [20, 109, 152]]) {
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
  [6, 162, 198, 292, 190], [12, 120, 141, 192, 518], [20, 109, 122, 158, 1958],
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
      await game.advanceDays(358 - second - 12);
      const balance = (id: string) => game.balance(id);
      const berries = await balance('berry');
      const wood = await balance('wood');
      if (strategy === 'plant') {
        for (let i = 0; i < 5; i++) await game.button(/Berry Field/).click();
        await game.advanceDays(42);
      } else {
        await game.button(/^Unassign 1 Wood Gnawer$/).click();
        await game.button(/^Assign 1 Mud Digger$/).click();
        await game.advanceDays(42);
        for (let i = 0; i < 5; i++) await game.button(/Protect Field/).click();
        await game.button(/^Unassign 1 Mud Digger$/).click();
        await game.button(/^Assign 1 Wood Gnawer$/).click();
      }
      await game.advanceDays(100);
      await expect(game.stat('beaver')).toHaveText('4');
      const cost = strategy === 'plant' ? plantingCost : 0;
      const autumn = (fields + (strategy === 'plant' ? 5 : 0)) * 6.3 - 34;
      const winter = fields * 1.575 + 5 * (strategy === 'plant' ? 1.575 : 4.725) - 34;
      expect(await balance('berry')).toBeCloseTo(berries + autumn * 42 + winter * 100 - cost);
      expect(await balance('wood')).toBeCloseTo(wood + 142 * 1.44 - (strategy === 'plant' ? 0 : 15.12));
    });
  }
}

for (const mills of [false, true]) {
  test('four lodges with twenty fields ' + (mills ? 'with sawmills' : 'without sawmills'), async ({ game, page }) => {
    await start(game, page, 20, 109);
    let day = 121;
    const batch = game.button(/Convert surplus/);
    async function fund(target: number, cost: number) {
      if (target > day + 1) await game.advanceDays(target - day - 1);
      expect(await availableWood(game)).toBeLessThan(cost);
      await game.advanceDays(1);
      expect(await availableWood(game)).toBeGreaterThanOrEqual(cost);
      await batch.click();
      day = target;
    }
    await fund(122, 25);
    await game.button(/Build Workshop/).click();
    for (const [date, cost, researchStart, work] of [
      [158, 87, 173, 4], [mills ? 223 : 214, 153, 238, 8], [mills ? 290 : 308, 267, 306, 16],
    ]) {
      await fund(date, cost);
      await game.button(/Build Lodge/).click();
      await fillLodge(game, page);
      day += 12;
      if (!mills) continue;
      await fund(researchStart, work === 4 ? 40 : work === 8 ? 50 : 100);
      for (let i = 0; i < 2; i++) await game.button(/^Unassign 1 Wood Gnawer$/).click();
      if (work === 4) {
        await game.button(/^Assign all Mud Diggers$/).click();
        await game.advanceDays(2);
        await game.button(/^Unassign all Mud Diggers$/).click();
        await game.button(/Survey Riverbank/).click();
        await game.button(/^Assign all Surveyors$/).click();
        await game.advanceDays(5);
        day += 7;
      }
      await game.button(/^Assign all Researchers$/).click();
      const mill = game.button(/(Build|Upgrade) Sawmill/);
      await expect(mill).toBeDisabled();
      await game.advanceDays(work);
      day += work;
      await mill.click();
      await game.button(/^Unassign all Researchers$/).click();
      await game.button(/^Assign all Wood Gnawers$/).click();
    }
    if (mills) {
      await page.reload();
      await expect(page.getByText('River Sawmill · Level 3/3')).toBeVisible();
      await expect(page.getByText('+9.72 Wood / day')).toBeVisible();
      await expect(game.button(/Upgrade Sawmill/)).toHaveCount(0);
    }
    await game.advanceDays(400 - day);
    if (!mills) await expect(game.stat('berry')).toHaveText('6036.75');
    await game.advanceDays(100);
    await expect(game.stat('beaver')).toHaveText('8');
    await expect(page.getByTestId('beaver-item-7')).toContainText('100%');
  });
}
