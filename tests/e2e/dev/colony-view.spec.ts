import type { Locator } from '@playwright/test';
import { test, expect } from '../fixtures/game.fixture';

function occupiedBanks(canvas: Locator) {
  return canvas.evaluate((element: HTMLCanvasElement) => {
    const context = element.getContext('2d')!;
    return [0, element.width / 2].map(x => {
      const pixels = context.getImageData(x, 0, element.width / 2, element.height).data;
      return pixels.some((channel, index) => index % 4 === 3 && channel > 0);
    });
  });
}

function leftBeaverEdge(canvas: Locator) {
  return canvas.evaluate((element: HTMLCanvasElement) => {
    const width = element.width / 2;
    const pixels = element.getContext('2d')!.getImageData(0, 0, width, element.height).data;
    let left = width;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 127) left = Math.min(left, Math.floor(i / 4) % width);
    }
    return left;
  });
}

test('draws one beaver per arrival and animates only while the game is running', async ({ game, page }) => {
  await game.button(/^Pause$/).click();
  const canvas = page.locator('main figure > div canvas');
  const river = page.locator('main figure > canvas');
  const frame = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  const riverFrame = () => river.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await expect(canvas).toHaveCount(0);

  await game.button(/^\+ Beaver$/).click();
  await expect.poll(() => occupiedBanks(canvas)).toEqual([true, false]);
  await game.button(/^\+ Beaver$/).click();
  await expect.poll(() => occupiedBanks(canvas)).toEqual([true, true]);

  const still = await frame();
  const stillRiver = await riverFrame();
  const startingEdge = await leftBeaverEdge(canvas);
  await page.clock.runFor(250);
  expect(await frame()).toBe(still);
  expect(await riverFrame()).toBe(stillRiver);
  await game.button(/^Resume$/).click();
  await page.clock.runFor(250);
  expect(await frame()).not.toBe(still);
  expect(await riverFrame()).not.toBe(stillRiver);
  expect(Math.abs(await leftBeaverEdge(canvas) - startingEdge)).toBeLessThan(4);
  await page.clock.runFor(2500);
  expect(await leftBeaverEdge(canvas)).toBeGreaterThan(startingEdge + 6);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(250);
  const reduced = await frame();
  const reducedRiver = await riverFrame();
  await page.clock.runFor(250);
  expect(await frame()).toBe(reduced);
  expect(await riverFrame()).toBe(reducedRiver);

  await game.button(/^Reset All$/).click();
  await page.getByRole('dialog', { name: 'Reset All' }).getByRole('button', { name: 'Erase Colony' }).click();
  await expect(canvas).toHaveCount(0);
});
