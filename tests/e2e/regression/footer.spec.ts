import { test, expect } from '../fixtures/game.fixture';
import metadata from '../../../package.json' with { type: 'json' };

test('read and close the license without leaving the paused colony', async ({ game, page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await game.button(/^Pause$/).click();
  await game.gather(1);
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'v' + metadata.version })).toBeVisible();
  const openLicense = footer.getByRole('button', { name: 'MIT License' });
  await openLicense.click();
  const license = page.getByRole('dialog', { name: 'MIT License' });
  await expect(license).toBeVisible();
  await expect(license).toContainText('Copyright (c) 2026 tucano');
  await license.getByRole('button', { name: 'Close license' }).click();
  await expect(license).toBeHidden();
  await expect(openLicense).toBeFocused();
  await openLicense.click();
  await page.keyboard.press('Escape');
  await expect(license).toBeHidden();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await expect(game.stat('berry')).toHaveText('1.00');
});
