import { test, expect } from '../fixtures/game.fixture';
import {
  AUTUMN_DAYS, DEFAULT_GAME_CONFIG, BERRY_BUSH_PRODUCTION_PER_TICK, GAME_TICK_TIME, SPRING_DAYS, SUMMER_DAYS, TICKS_PER_DAY, WINTER_DAYS,
} from '../../../src/config/game';

test.use({ viewport: { width: 390, height: 800 }, colony: { mud: 37 } });

test('switches the riverbank illustration and animates the water in every season', async ({ game, page }) => {
  const image = page.getByRole('img', { name: /the colony site/i });
  const river = page.locator('main figure > canvas');
  const foamFrame = () => river.evaluate((element: HTMLCanvasElement) => {
    const pixels = element.getContext('2d')!.getImageData(552, 233, 28, 17).data;
    const colors = [];
    for (let index = 0; index < pixels.length; index += 4) {
      // The sampled backdrop is opaque at the bend. The other passes are translucent.
      if (pixels[index + 3] > 245) colors.push(pixels[index], pixels[index + 1], pixels[index + 2]);
    }
    return colors;
  });
  const seasons = [
    [0, 'Winter'],
    [WINTER_DAYS, 'Spring'],
    [SPRING_DAYS, 'Summer'],
    [SUMMER_DAYS, 'Autumn'],
    [AUTUMN_DAYS, 'Winter'],
  ] as const;

  for (const [days, season] of seasons) {
    if (days) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await game.advanceDays(days);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
    await expect(image).toHaveAttribute('alt', new RegExp(`^${season}\\.`));
    await expect(image).toHaveAttribute('src', new RegExp(`riverbank-${season.toLowerCase()}[-.]`));
    await image.evaluate((element: HTMLImageElement) => element.decode());
    expect(await river.evaluate((element: HTMLCanvasElement) => {
      const context = element.getContext('2d')!;
      const sky = context.getImageData(500, 60, 100, 50).data;
      const bank = context.getImageData(165, 165, 160, 80).data;
      const water = context.getImageData(480, 285, 100, 30).data;
      return sky.every(value => value === 0) && bank.every(value => value === 0)
        && water.some((value, index) => index % 4 === 3 && value > 0);
    })).toBe(true);
    await expect.poll(async () => (await foamFrame()).length).toBeGreaterThan(0);
    const before = await foamFrame();
    await page.clock.runFor(250);
    expect(await foamFrame()).not.toEqual(before);
  }
});

test('grows a colony and preserves jobs and mud on reload', async ({ game, page, saveKey }) => {
  const mud = page.getByTestId('mud-count-header');
  const pause = game.button(/^Pause$/);
  const resume = game.button(/^Resume$/);
  await expect(game.jobs).toHaveCount(0);
  await expect(mud).toHaveText('37.00');
  await expect(game.button(/Berry Bush/)).toHaveCount(0);
  await expect(game.button(/Lodge/)).toHaveCount(0);
  await pause.click();
  await game.gather(92);
  for (let i = 0; i < 6; i++) await game.button(/Berry Bush/).click();
  await expect(game.button(/Berry Bush/)).toBeDisabled();
  await expect(game.stat('berry')).toHaveText('1.00');
  await resume.click();
  await game.advanceDays(100);
  await pause.click();
  await expect(game.stat('berry')).toHaveText('1000.00');
  await expect(game.button(/Gather Berries/)).toBeDisabled();

  const single = game.button(/Gnaw Wood/);
  const batch = game.button(/Convert surplus/);
  await single.click();
  await expect(game.stat('wood')).toHaveText('1.00');
  await expect(batch).toContainText('+7 Wood');
  await batch.click();
  await resume.click();
  const refillDays = Math.ceil(800 / (6 * BERRY_BUSH_PRODUCTION_PER_TICK * TICKS_PER_DAY));
  for (let i = 0; i < 6; i++) {
    await game.advanceDays(refillDays);
    await batch.click();
  }
  await pause.click();
  await expect(game.stat('berry')).toHaveText('200.00');
  await expect(game.stat('wood')).toHaveText('56.00');
  await expect(batch).toBeDisabled();
  await expect(single).toBeEnabled();
  await expect(game.jobs).toHaveCount(0);
  await game.button(/Lodge/).click();
  await resume.click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.LODGE_BUILD_DAYS);
  await pause.click();
  await expect(game.jobs).toBeVisible();
  await expect(game.stat('beaver')).toHaveText('0');
  const assign = game.button(/^Assign 1 Wood Gnawer$/);
  await expect(assign).toBeDisabled();
  await expect(mud).toHaveText('37.00');
  await expect(game.stat('wood')).toHaveText('6.00');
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
  await expect(game.stat('wood')).toHaveText('6.18');
  const berries = await game.stat('berry').innerText();
  await page.reload();
  await expect(resume).toBeVisible();
  await game.advanceDays(2);
  await expect(game.stat('berry')).toHaveText(berries);
  await expect(game.stat('wood')).toHaveText('6.18');
  await expect(game.button(/Build Lodge/)).toHaveAccessibleDescription(/Owned: 1/);
  await expect(game.jobs).toBeVisible();
  await expect(mud).toHaveText('37.00');
  await expect(game.button(/^Unassign 1 Wood Gnawer$/)).toBeEnabled();
  const savedMud = await page.evaluate(key => {
    const snapshot = JSON.parse(localStorage.getItem(key)!);
    return JSON.parse(snapshot.records['mud-storage']).state.mud;
  }, saveKey);
  expect(savedMud).toBe(37);
});
