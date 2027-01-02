import { test, expect } from '../fixtures/game.fixture';
import metadata from '../../../package.json' with { type: 'json' };

test('opens the localized About dialog from the game menu and restores focus', async ({ game, page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await game.button(/^Pause$/).click();
  const menu = page.getByRole('button', { name: 'Game menu' });
  const panel = page.locator(`[id="${await menu.getAttribute('aria-controls')}"]`);

  await menu.click();
  await expect(panel.getByRole('separator')).toHaveCount(3);
  await panel.getByRole('button', { name: 'About', exact: true }).click();
  const about = page.getByRole('dialog', { name: 'About Damn Beavers' });
  await expect(about).toBeVisible();
  await expect(about).toContainText(`Version ${metadata.version}`);
  await expect(about.getByRole('link', { name: 'GitHub repository' }))
    .toHaveAttribute('href', 'https://github.com/tucano/damn-beavers');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Escape');
  await expect(about).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.press('Enter');
  await panel.getByRole('combobox', { name: 'Language' }).selectOption('it');
  await panel.getByRole('button', { name: 'Informazioni', exact: true }).click();
  const informazioni = page.getByRole('dialog', { name: 'Informazioni su Damn Beavers' });
  await expect(informazioni).toContainText(`Versione ${metadata.version}`);
  await informazioni.getByRole('button', { name: 'Chiudi' }).click();
  await expect(informazioni).toBeHidden();
  await expect(page.getByRole('button', { name: 'Menu di gioco' })).toBeFocused();
  await expect(game.button(/^Riprendi$/)).toBeVisible();
});
