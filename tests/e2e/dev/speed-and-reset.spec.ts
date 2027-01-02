import { DEFAULT_GAME_CONFIG, LODGE_BASE_COST_WOOD, BERRY_CAPACITY, DAYS_IN_YEAR, GAME_TICK_TIME, TICKS_PER_DAY, WINTER_DAYS, SPRING_DAYS, SUMMER_DAYS } from '../../../src/config/game';
import { DEBUG_WOOD, DEBUG_BERRIES, DEBUG_SPEED } from '../../../src/config/runtime';
import type { Page } from '@playwright/test';
import { test, expect } from '../fixtures/game.fixture';

async function reset(page: Page, name: 'Reset All' | 'Reset Time', accept: boolean) {
  const trigger = page.getByRole('button', { name, exact: true });
  if (name === 'Reset All') {
    await trigger.click();
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: accept ? 'Erase Colony' : 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    return;
  }
  let prompted = false;
  page.once('dialog', async dialog => {
    prompted = dialog.type() === 'confirm';
    if (accept) await dialog.accept();
    else await dialog.dismiss();
  });
  await trigger.click();
  expect(prompted, name + ' needs confirmation').toBe(true);
}

test('accelerated speed follows the configured rate in foreground Chrome', async ({ page }) => {
  await page.goto('./');
  await page.getByTitle('Pause').click();
  await page.getByRole('button', { name: `${DEBUG_SPEED}x Speed` }).click();
  // Measure inside Chrome so the test runner's scheduling does not affect the interval.
  const calendar = page.getByRole('banner').getByText(/^Year /);
  const result = await calendar.evaluate(async label => {
    const start = label.textContent!;
    const t = performance.now();
    document.querySelector<HTMLButtonElement>('[title="Resume"]')!.click();
    await new Promise(resolve => setTimeout(resolve, 1100));
    document.querySelector<HTMLButtonElement>('[title="Pause"]')!.click();
    return { start, end: label.textContent!, ms: performance.now() - t };
  });
  function day(label: string) {
    const [, year, season, date] = label.match(/Year (\d+) - (\w+) - Day (\d+)/)!;
    const offsets: Record<string, number> = {
      Winter: 0, Spring: WINTER_DAYS, Summer: WINTER_DAYS + SPRING_DAYS, Autumn: WINTER_DAYS + SPRING_DAYS + SUMMER_DAYS,
    };
    return (Number(year) - 1) * DAYS_IN_YEAR + offsets[season] + Number(date);
  }
  expect(Math.abs(day(result.end) - day(result.start) - result.ms * DEBUG_SPEED / (GAME_TICK_TIME * TICKS_PER_DAY))).toBeLessThan(6);
});

test('Reset All requires confirmation and restarts an empty colony at normal speed', async ({ game, page }) => {
  await game.button(/^Pause$/).click();
  await game.button(new RegExp(`^${DEBUG_SPEED}x Speed$`)).click();
  for (let i = 0; i < 10; i++) await game.button(/^\+ Beaver$/).click();
  for (let i = 0; i < Math.ceil(LODGE_BASE_COST_WOOD / DEBUG_WOOD); i++) await game.button(new RegExp(`^\\+${DEBUG_WOOD} Wood$`)).click();
  await game.button(/Lodge/).click();
  await game.button(new RegExp(`^\\+${DEBUG_BERRIES} Berries$`)).click();
  await expect(game.button(/Lodge/)).toContainText('Under construction');
  await game.button(/^Collapse Village Actions$/).click();
  await reset(page, 'Reset All', false);
  await expect(page.getByTestId('beaver-count-header')).toHaveText('10');
  await reset(page, 'Reset All', true);
  await expect(page.getByTestId('beaver-count-header')).toHaveCount(0);
  await expect(game.jobs).toHaveCount(0);
  for (const action of [/Berry Bush/, /Gnaw Wood/, /Convert surplus/, /Build Lodge/]) {
    await expect(game.button(action)).toHaveCount(0);
  }
  await expect(game.button(/^Gather Berries/)).toBeVisible();
  await expect(game.button(/^Collapse Debug Panel$/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Statistics' })).toBeVisible();
  await page.reload();
  await expect(game.button(new RegExp(`^${DEBUG_SPEED}x Speed$`))).toBeVisible();
  await expect(game.button(/^Pause$/)).toBeVisible();
  await game.advanceDays(1);
  await expect(page.getByText('Year 1 - Winter - Day 2', { exact: true })).toBeVisible();
});

test('Reset Time keeps jobs, speed and pause through reload and rewinds birthdays', async ({ game, page, saveKey }) => {
  await game.button(new RegExp(`^${DEBUG_SPEED}x Speed$`)).click();
  await page.clock.runFor((WINTER_DAYS + 10) * TICKS_PER_DAY * GAME_TICK_TIME / DEBUG_SPEED);
  await game.button(/^Pause$/).click();
  const calendar = page.getByRole('banner').getByText(/^Year /);
  await expect(calendar).toContainText('Spring');
  await game.button(/^\+ Beaver$/).click();
  for (let i = 0; i < Math.ceil(LODGE_BASE_COST_WOOD / DEBUG_WOOD); i++) await game.button(new RegExp(`^\\+${DEBUG_WOOD} Wood$`)).click();
  await expect(game.jobs).toHaveCount(0);
  await game.button(/Lodge/).click();
  await game.button(/^1x Speed$/).click();
  await game.button(/^Resume$/).click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.LODGE_BUILD_DAYS);
  await game.button(/^Pause$/).click();
  await game.button(new RegExp(`^${DEBUG_SPEED}x Speed$`)).click();
  const before = await calendar.innerText();
  await game.button(/^Assign 1 Wood Gnawer$/).click();
  await game.button(new RegExp(`^\\+${DEBUG_BERRIES} Berries$`)).click();
  await reset(page, 'Reset Time', false);
  await expect(calendar).toHaveText(before);
  await reset(page, 'Reset Time', true);
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(calendar).toHaveText('Year 1 - Winter - Day 1');
  await expect(page.getByTestId('berry-count-header')).toHaveText(Math.min(BERRY_CAPACITY, DEBUG_BERRIES).toFixed(2));
  await expect(game.button(/^Unassign 1 Wood Gnawer$/)).toBeEnabled();
  const birthday = await page.evaluate(key => {
    const snapshot = JSON.parse(localStorage.getItem(key)!);
    return JSON.parse(snapshot.records['beaver-storage']).state.beavers[0].birthday;
  }, saveKey);
  expect(birthday).toBe(0);
  await game.button(/^1x Speed$/).click();
  await game.advanceDays(1);
  await expect(calendar).toHaveText('Year 1 - Winter - Day 1');
});
