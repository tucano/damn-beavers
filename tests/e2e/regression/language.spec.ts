import { test, expect } from '../fixtures/game.fixture';

test.use({ locale: 'it-IT', viewport: { width: 320, height: 800 } });

test('Italian browser, live language switch and saved preference', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Pausa', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.getByText(/Anno 1 - Inverno - Giorno/)).toBeVisible();
  await expect(page.getByRole('contentinfo').getByRole('combobox')).toHaveCount(0);
  const gather = page.getByRole('button', { name: /Raccogli bacche/ });
  for (let i = 0; i < 10; i++) await gather.click();
  const bush = page.getByRole('group', { name: 'Dettagli su Cespuglio di bacche' }).getByRole('button');
  await bush.hover();
  await expect(page.getByRole('tooltip')).toContainText('+3,15 bacche');
  await bush.click();
  await gather.click();
  const berries = page.getByTestId('berry-count-header');
  await expect(berries).toHaveText('1,00');
  await expect(page.getByRole('button', { name: /^Magazzino di bacche/ })).toContainText('Costo in legno: 10');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: 'Menu di gioco' }).click();
  await page.getByRole('combobox', { name: 'Lingua' }).selectOption('en');
  await expect(berries).toHaveText('1.00');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Game menu' }).click();
  const language = page.getByRole('combobox', { name: 'Language' });
  await expect(language).toHaveValue('en');
  await expect(berries).toHaveText('1.00');
  await language.selectOption('it');
  await expect(page.getByRole('button', { name: 'Riprendi' })).toBeVisible();
});

test.describe('established colony', () => {
  test.use({ colony: { lodges: 1, residents: ['Ash'], foodStore: true, bushes: 4, berries: 300 } });

  test('keeps workers assigned across translations', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('button', { name: 'Pausa', exact: true }).click();
    await page.getByRole('button', { name: 'Assegna 1 ricercatore', exact: true }).click();
    await expect(page.getByTestId('beaver-item-0')).toContainText('Ricercatore');
    await expect(page.getByRole('button', { name: /Studia l’irrigazione/ })).toContainText('3,15');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.getByRole('button', { name: 'Menu di gioco' }).click();
    await page.getByRole('combobox', { name: 'Lingua' }).selectOption('en');
    await expect(page.getByTestId('beaver-item-0')).toContainText('Researcher');
    await page.getByRole('button', { name: 'Unassign 1 Researcher', exact: true }).click();
  });
});
