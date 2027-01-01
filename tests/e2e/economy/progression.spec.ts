import type { Page } from '@playwright/test';
import { test, expect, type Game } from '../fixtures/game.fixture';
import { GAME_TICK_TIME, TICKS_PER_DAY } from '../../../src/config/game';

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
  await collect(game, first - day - 1, target);
  expect(await game.balance('wood')).toBeLessThan(50);
  await game.advanceDays(1);
  if (await batch.isEnabled()) await batch.click();
  await game.button(/Lodge/).click();
  await expect(game.jobs).toBeVisible();
  expect(await game.balance('wood')).toBe(target === 6 ? 0 : 1);

  await fillLodge(game, page, true);
}

// Make room before the next harvest. Even in spring, leave space for
// the housing reserve and the fractional remainder of the last conversion.
async function collect(game: Game, days: number, fields: number) {
  const batch = game.button(/Convert surplus/);
  const step = Math.max(1, Math.floor(700 / (fields * 9.45)));
  while (days > 0) {
    const n = Math.min(days, step);
    await game.advanceDays(n);
    if (await batch.count() && await batch.isEnabled()) await batch.click();
    days -= n;
  }
}

async function fillLodge(game: Game, page: Page, convert = false) {
  // Fix each arrival at the end of day six after the previous milestone.
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => { Math.random = () => 0.5; });
    if (convert) await collect(game, 3, 20);
    await page.clock.runFor(((convert ? 3 : 6) * TICKS_PER_DAY - 1) * GAME_TICK_TIME);
    await page.evaluate(() => { Math.random = () => 0; });
    await page.clock.runFor(GAME_TICK_TIME);
    await game.button(/^Assign 1 Wood Gnawer$/).click();
    if (convert && await game.button(/Convert surplus/).isEnabled()) await game.button(/Convert surplus/).click();
  }
  await page.evaluate(() => { Math.random = () => 0.5; });
}

test('first year with twenty fields and capped production', async ({ game, page }) => {
  await start(game, page, 20, 109);
  await game.advanceDays(400 - 121);
  await expect(game.stat('berry')).toHaveText('1000.00');
  await expect(game.stat('wood')).toHaveText('100.00');
  for (const i of [0, 1]) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
  await game.button(/^Pause$/).click();
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(game.stat('berry')).toHaveText('1000.00');
  await expect(game.stat('wood')).toHaveText('100.00');
});

for (const [fields, first, second] of [[6, 162, 307], [12, 120, 187], [20, 109, 152]]) {
  test('second lodge and next winter with ' + fields + ' fields', async ({ game, page }) => {
    await start(game, page, fields, first);
    await collect(game, second - first - 12 - 1, fields);
    const batch = game.button(/Convert surplus/);
    expect(await availableWood(game)).toBeLessThan(87);
    await game.advanceDays(1);
    expect(await availableWood(game)).toBeGreaterThanOrEqual(87);
    if (await batch.isEnabled()) await batch.click();
    await game.button(/Lodge/).click();
    await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 2/);
    await fillLodge(game, page);
    await game.advanceDays(400 - second - 12);
    await expect(game.stat('beaver')).toHaveText('4');
    // No replacement arrivals. Count the original residents who survive winter.
    await game.advanceDays(100);
    await expect(game.stat('beaver')).toHaveText(fields === 6 ? '0' : '4');
    if (fields > 6) {
      for (let i = 0; i < 4; i++) await expect(page.getByTestId('beaver-item-' + i)).toContainText(fields === 12 ? '25%' : '100%');
    }
  });
}

async function availableWood(game: Game) {
  const batch = await game.button(/Convert surplus/).innerText();
  const units = Number(batch.match(/\+(\d+)/)?.[1] ?? 0);
  return units + await game.balance('wood');
}

for (const [fields, first, workshop, second, plantingCost] of [
  [6, 162, 198, 292, 190], [12, 120, 141, 192, 518], [20, 109, 122, 158, 1958],
]) {
  for (const strategy of ['plant', 'protect']) {
    test(strategy + ' after the Workshop with ' + fields + ' fields', async ({ game, page }) => {
      await start(game, page, fields, first);
      await collect(game, workshop - first - 13, fields);
      expect(await availableWood(game)).toBeLessThan(25);
      await game.advanceDays(1);
      if (await game.button(/Convert surplus/).isEnabled()) await game.button(/Convert surplus/).click();
      await game.button(/Build Workshop/).click();
      await collect(game, second - workshop - 1, fields);
      expect(await availableWood(game)).toBeLessThan(87);
      await game.advanceDays(1);
      if (await game.button(/Convert surplus/).isEnabled()) await game.button(/Convert surplus/).click();
      await game.button(/Lodge/).click();
      await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 2/);
      await fillLodge(game, page);
      if (fields === 20) {
        await game.advanceDays(20);
        await game.button(/Berry Store/).click();
      }
      await game.advanceDays(358 - second - 12 - (fields === 20 ? 20 : 0));
      const balance = (id: string) => game.balance(id);
      const berries = await balance('berry');
      const wood = await balance('wood');
      if (strategy === 'plant') {
        for (let i = 0; i < 5; i++) await game.button(/Berry Field/).click();
        await game.advanceDays(42);
      } else {
        await game.button(/^Unassign 1 Wood Gnawer$/).click();
        await game.button(/^Assign 1 Mud Digger$/).click();
        for (const days of [6, 7, 8, 10, 11]) {
          await game.advanceDays(days);
          await game.button(/Protect Field/).click();
        }
        await game.button(/^Unassign 1 Mud Digger$/).click();
        await game.button(/^Assign 1 Wood Gnawer$/).click();
      }
      await game.advanceDays(100);
      await expect(game.stat('beaver')).toHaveText('4');
      const cost = strategy === 'plant' ? plantingCost : 0;
      const autumn = (fields + (strategy === 'plant' ? 5 : 0)) * 6.3 - 34;
      const winter = fields * 1.575 + 5 * (strategy === 'plant' ? 1.575 : 4.725) - 34;
      const cap = fields === 20 ? 2000 : 1000;
      const stock = Math.min(cap, berries + autumn * 42 - cost);
      expect(await balance('berry')).toBeCloseTo(Math.min(cap, Math.max(0, stock + winter * 100)));
      expect(await balance('wood')).toBeCloseTo(Math.min(100, wood + 142 * 1.44 - (strategy === 'plant' ? 0 : 15.12)));
    });
  }
}

for (const mills of [false, true]) {
  test('four lodges with twenty fields ' + (mills ? 'with sawmills' : 'without sawmills'), async ({ game, page }) => {
    await start(game, page, 20, 109);
    let day = 121;
    const batch = game.button(/Convert surplus/);
    async function fund(cost: number) {
      while (await game.balance('wood') < cost && day < 399) {
        if (await batch.isEnabled()) await batch.click();
        if (await game.balance('wood') >= cost) break;
        const wait = day < 200 ? 3 : 5;
        await game.advanceDays(wait);
        day += wait;
      }
      expect(await game.balance('wood')).toBeGreaterThanOrEqual(cost);
    }
    await fund(25);
    await game.button(/Build Workshop/).click();
    for (const [cost, pile, work] of [[87, 0, 4], [153, 15, 8], [267, 23, 16]]) {
      if (pile) {
        await fund(pile);
        await game.button(/^Wood Pile/).click();
      }
      await fund(cost);
      await game.button(/Build Lodge/).click();
      await fillLodge(game, page, true);
      day += 12;
      if (!mills) continue;
      await fund(work === 4 ? 40 : work === 8 ? 50 : 100);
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
      // Reload resets the controlled arrival rolls. Keep replacement residents out.
      await page.evaluate(() => { Math.random = () => 0.5; });
      await expect(page.getByText('River Sawmill · Level 3/3')).toBeVisible();
      await expect(page.getByText('+9.72 Wood / day')).toBeVisible();
      await expect(game.button(/Upgrade Sawmill/)).toHaveCount(0);
    }
    expect(day).toBeLessThan(400);
    await game.advanceDays(400 - day);
    await expect(game.stat('berry')).toHaveText('1000.00');
    await game.advanceDays(100);
    await expect(game.stat('beaver')).toHaveText('0');
  });
}
