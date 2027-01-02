import type { Page } from '@playwright/test';
import { test, expect, type Game } from '../fixtures/game.fixture';
import { berryHarvestPerTick } from '../../../src/utils/food';
import { berryBushCost, lodgeCost, protectionCost, sawmillCost } from '../../../src/utils/buildingCosts';
import { storageCapacity, storageCost } from '../../../src/utils/storage';
import { woodPerTick } from '../../../src/utils/economy';
import {
  BERRY_CAPACITY, BERRY_CONSUMPTION_PER_TICK, BERRY_BUSH_BASE_COST, DEFAULT_GAME_CONFIG, MUD_PER_TICK, SPRING_DAYS, SURVEY_MUD, SURVEY_WORK, DAYS_IN_YEAR, GAME_TICK_TIME, SAWMILL_LEVELS, SCIENCE_PER_TICK,
  SURVEY_WOOD, TICKS_PER_DAY, WINTER_DAYS, WOOD_CAPACITY, WORKSHOP_COST,
} from '../../../src/config/game';

const firstLodgeWithTwentyBushes = 113;
const { LODGE_BUILD_DAYS, WORKSHOP_BUILD_DAYS, STORAGE_BUILD_DAYS, RIVERBANK_BUILD_DAYS, SAWMILL_BUILD_DAYS } = DEFAULT_GAME_CONFIG;

async function start(game: Game, page: Page, target: number, first: number) {
  const bush = game.button(/Berry Bush/);
  const batch = game.button(/Convert surplus/);
  await game.gather(BERRY_BUSH_BASE_COST);
  await bush.click();
  let bushes = 1;
  let day = 0;
  while (bushes < target && day < first) {
    day++;
    await game.advanceDays(1);
    if (await bush.isEnabled()) {
      await bush.click();
      bushes++;
    }
  }
  expect(bushes).toBe(target);
  await collect(game, first - day - 1, target);
  expect(await game.balance('wood')).toBeLessThan(lodgeCost(0));
  await game.advanceDays(1);
  if (await batch.isEnabled()) await batch.click();
  await game.button(/Lodge/).click();
  await expect(game.jobs).toHaveCount(0);
  await game.advanceDays(LODGE_BUILD_DAYS);
  await expect(game.jobs).toBeVisible();
  expect(await game.balance('wood')).toBe(0);

  await fillLodge(game, page, true);
}

// Make room before the next harvest. Even in spring, leave space for
// the housing reserve and the fractional remainder of the last conversion.
async function collect(game: Game, days: number, bushes: number) {
  const batch = game.button(/Convert surplus/);
  const step = Math.max(1, Math.floor(700 / (berryHarvestPerTick({ berryBushes: bushes, protectedBushes: 0 }, WINTER_DAYS) * TICKS_PER_DAY)));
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

test('first year with twenty bushes and capped production', async ({ game, page }) => {
  await start(game, page, 20, firstLodgeWithTwentyBushes);
  await game.advanceDays(DAYS_IN_YEAR - firstLodgeWithTwentyBushes - LODGE_BUILD_DAYS - 12);
  await expect(game.stat('berry')).toHaveText(BERRY_CAPACITY.toFixed(2));
  await expect(game.stat('wood')).toHaveText(WOOD_CAPACITY.toFixed(2));
  for (const i of [0, 1]) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
  await game.button(/^Pause$/).click();
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(game.stat('berry')).toHaveText(BERRY_CAPACITY.toFixed(2));
  await expect(game.stat('wood')).toHaveText(WOOD_CAPACITY.toFixed(2));
});

const openingStarts = [[6, 193], [12, 129], [20, firstLodgeWithTwentyBushes]];

for (const [bushes, first] of openingStarts) {
  test('second lodge and next winter with ' + bushes + ' bushes', async ({ game, page }) => {
    await start(game, page, bushes, first);
    let day = first + LODGE_BUILD_DAYS + 12;
    day = await fundAtDailyChecks(game, lodgeCost(1), day);
    await game.button(/Lodge/).click();
    await game.advanceDays(LODGE_BUILD_DAYS);
    await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 2/);
    await fillLodge(game, page);
    await game.advanceDays(DAYS_IN_YEAR - day - LODGE_BUILD_DAYS - 12);
    await expect(game.stat('beaver')).toHaveText('4');
    await game.advanceDays(WINTER_DAYS);
    await expect(game.stat('beaver')).toHaveText(bushes === 20 ? '4' : /^[1-3]$/);
    if (bushes === 20) {
      for (let i = 0; i < 4; i++) await expect(page.getByTestId('beaver-item-' + i)).toContainText('100%');
    }
  });
}

async function fundAtDailyChecks(game: Game, price: number, day: number) {
  const convert = game.button(/Convert surplus/);
  while (await availableWood(game) < price && day < DAYS_IN_YEAR) {
    if (await convert.isEnabled()) await convert.click();
    await game.advanceDays(1);
    day++;
  }
  if (await game.balance('wood') < price && await convert.isEnabled()) await convert.click();
  expect(await game.balance('wood')).toBeGreaterThanOrEqual(price);
  return day;
}

async function availableWood(game: Game) {
  const batch = await game.button(/Convert surplus/).innerText();
  const units = Number(batch.match(/\+(\d+)/)?.[1] ?? 0);
  return units + await game.balance('wood');
}

for (const [bushes, first] of openingStarts) {
  for (const strategy of ['plant', 'protect']) {
    test(strategy + ' after the Workshop with ' + bushes + ' bushes', async ({ game, page }) => {
      await start(game, page, bushes, first);
      let day = first + LODGE_BUILD_DAYS + 12;
      day = await fundAtDailyChecks(game, WORKSHOP_COST, day);
      await game.button(/Build Workshop/).click();
      await game.advanceDays(WORKSHOP_BUILD_DAYS);
      day = await fundAtDailyChecks(game, lodgeCost(1), day + WORKSHOP_BUILD_DAYS);
      await game.button(/Lodge/).click();
      await game.advanceDays(LODGE_BUILD_DAYS);
      await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 2/);
      await fillLodge(game, page);
      day += LODGE_BUILD_DAYS + 12;
      const planting = strategy === 'plant';
      const extraBerryStore = bushes === 20 || (bushes === 6 && planting);
      if (bushes === 20) {
        await game.advanceDays(20);
        day += 20;
      }
      if (extraBerryStore) {
        await game.button(/Berry Store/).click();
        await game.advanceDays(STORAGE_BUILD_DAYS);
        day += STORAGE_BUILD_DAYS;
      }
      const upgrades = [0, 1, 2, 3, 4];
      const protectionDays = upgrades.map(i => Math.round(protectionCost(i) / (MUD_PER_TICK * TICKS_PER_DAY)));
      const autumnDays = protectionDays.reduce((sum, days) => sum + days, 0) + (planting ? 0 : upgrades.length * RIVERBANK_BUILD_DAYS);
      const preparationStart = Math.max(day, DAYS_IN_YEAR - autumnDays);
      await game.advanceDays(preparationStart - day);
      const balance = (id: string) => game.balance(id);
      const berries = await balance('berry');
      const wood = await balance('wood');
      // The smallest planting strategy needs seven bushes and room to stock up before winter.
      const plantCount = bushes === 6 ? 7 : upgrades.length;
      if (planting) {
        for (let i = 0; i < plantCount; i++) await game.button(/Berry Bush/).click();
        await game.advanceDays(autumnDays);
      } else {
        await game.button(/^Unassign 1 Wood Gnawer$/).click();
        await game.button(/^Assign 1 Mud Digger$/).click();
        for (const days of protectionDays) {
          await game.advanceDays(days);
          await game.button(/Protect Bush/).click();
          await game.advanceDays(RIVERBANK_BUILD_DAYS);
        }
        await game.button(/^Unassign 1 Mud Digger$/).click();
        await game.button(/^Assign 1 Wood Gnawer$/).click();
      }
      await game.advanceDays(DAYS_IN_YEAR + WINTER_DAYS - preparationStart - autumnDays);
      await expect(game.stat('beaver')).toHaveText('4');
      if (preparationStart + autumnDays > DAYS_IN_YEAR) return;
      let cost = 0;
      for (let i = 0; planting && i < plantCount; i++) cost += berryBushCost(bushes + i);
      const total = bushes + (planting ? plantCount : 0);
      const demand = 4 * BERRY_CONSUMPTION_PER_TICK;
      const autumn = (berryHarvestPerTick({ berryBushes: total, protectedBushes: 0 }, DAYS_IN_YEAR - 1) - demand) * TICKS_PER_DAY;
      const winter = (berryHarvestPerTick({ berryBushes: total, protectedBushes: planting ? 0 : upgrades.length }, DAYS_IN_YEAR) - demand) * TICKS_PER_DAY;
      const cap = storageCapacity('berries', Number(extraBerryStore));
      const stock = Math.min(cap, berries + autumn * autumnDays - cost);
      expect(await balance('berry')).toBeCloseTo(Math.min(cap, Math.max(0, stock + winter * WINTER_DAYS)));
      const workerDays = 4 * (autumnDays + WINTER_DAYS) - (planting ? 0 : autumnDays);
      const output = woodPerTick({ workshop: true, sawmill: 0 }) * TICKS_PER_DAY;
      const diggingWood = planting ? 0 : autumnDays * DEFAULT_GAME_CONFIG.MUD_DIGGER_WOOD_PER_DAY;
      expect(await balance('wood')).toBeCloseTo(Math.min(WOOD_CAPACITY, wood + workerDays * output - diggingWood));
    });
  }
}

for (const mills of [false, true]) {
  test('four lodges with twenty bushes ' + (mills ? 'with sawmills' : 'without sawmills'), async ({ game, page }) => {
    await start(game, page, 20, firstLodgeWithTwentyBushes);
    let day = firstLodgeWithTwentyBushes + LODGE_BUILD_DAYS + 12;
    const batch = game.button(/Convert surplus/);
    async function fund(cost: number) {
      while (await game.balance('wood') < cost && day < DAYS_IN_YEAR - 1) {
        if (await batch.isEnabled()) await batch.click();
        if (await game.balance('wood') >= cost) break;
        const wait = day < WINTER_DAYS + SPRING_DAYS ? 3 : 5;
        await game.advanceDays(wait);
        day += wait;
      }
      expect(await game.balance('wood')).toBeGreaterThanOrEqual(cost);
    }
    await fund(WORKSHOP_COST);
    await game.button(/Build Workshop/).click();
    await game.advanceDays(WORKSHOP_BUILD_DAYS);
    day += WORKSHOP_BUILD_DAYS;
    let piles = 0;
    let level = 0;
    for (let owned = 1; owned < 4; owned++) {
      const cost = lodgeCost(owned);
      while (cost > storageCapacity('wood', piles)) {
        await fund(storageCost('wood', piles));
        piles++;
        await game.button(/^Wood Pile/).click();
        await game.advanceDays(STORAGE_BUILD_DAYS);
        day += STORAGE_BUILD_DAYS;
      }
      await fund(cost);
      await game.button(/Build Lodge/).click();
      await game.advanceDays(LODGE_BUILD_DAYS);
      day += LODGE_BUILD_DAYS;
      await fillLodge(game, page, true);
      day += 12;
      const millCost = sawmillCost(level);
      if (!mills || level >= SAWMILL_LEVELS || owned + 1 < millCost.lodges) continue;
      const work = Math.ceil(millCost.science / (2 * SCIENCE_PER_TICK * TICKS_PER_DAY));
      await fund(millCost.wood + (level === 0 ? SURVEY_WOOD : 0));
      for (let i = 0; i < 2; i++) await game.button(/^Unassign 1 Wood Gnawer$/).click();
      if (level === 0) {
        await game.button(/^Assign all Mud Diggers$/).click();
        const digging = Math.ceil(SURVEY_MUD / (2 * MUD_PER_TICK * TICKS_PER_DAY));
        const surveying = Math.ceil(SURVEY_WORK / (2 * TICKS_PER_DAY));
        await game.advanceDays(digging);
        await game.button(/^Unassign all Mud Diggers$/).click();
        await game.button(/Survey Riverbank/).click();
        await game.button(/^Assign all Surveyors$/).click();
        await game.advanceDays(surveying);
        day += digging + surveying;
      }
      await game.button(/^Assign all Researchers$/).click();
      const mill = game.button(/(Build|Upgrade) Sawmill/);
      await expect(mill).toBeDisabled();
      await game.advanceDays(work);
      day += work;
      await mill.click();
      await game.advanceDays(SAWMILL_BUILD_DAYS);
      day += SAWMILL_BUILD_DAYS;
      level++;
      await game.button(/^Unassign all Researchers$/).click();
      await game.button(/^Assign all Wood Gnawers$/).click();
    }
    if (mills) {
      await page.reload();
      // Reload resets the controlled arrival rolls. Keep replacement residents out.
      await page.evaluate(() => { Math.random = () => 0.5; });
      await expect(page.getByText(`River Sawmill · Level ${level}/${SAWMILL_LEVELS}`)).toBeVisible();
      const output = 8 * woodPerTick({ workshop: true, sawmill: level }) * TICKS_PER_DAY;
      await expect(page.getByText(`+${output.toFixed(2)} Wood / day`)).toBeVisible();
      await expect(game.button(/Upgrade Sawmill/)).toHaveCount(level === SAWMILL_LEVELS ? 0 : 1);
    }
    expect(day).toBeLessThan(DAYS_IN_YEAR);
    await game.advanceDays(DAYS_IN_YEAR - day);
    await expect(game.stat('berry')).toHaveText(BERRY_CAPACITY.toFixed(2));
    await game.advanceDays(WINTER_DAYS);
    await expect(game.stat('beaver')).toHaveText(/^[3-7]$/);
  });
}
