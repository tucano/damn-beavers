import { test, expect } from '../fixtures/game.fixture';

test('a second tab takes ownership after the closing tab flushes pending changes', async ({ page: owner, context, saveKey }) => {
  const other = await context.newPage();
  const retry = other.getByRole('button', { name: 'Try again' });
  const blocked = other.getByText(/Another tab controls/);

  await owner.goto('./');
  await owner.getByTitle('Pause').click();
  await other.goto('./');
  await blocked.waitFor();
  await expect(other.getByText('Gather Berries')).toHaveCount(0);

  await owner.getByText('Gather Berries').click();
  await owner.reload();
  await owner.getByTitle('Resume').waitFor();
  await expect(owner.getByTestId('berry-count-header')).toHaveText('1.00');
  await retry.click();
  await blocked.waitFor();

  // Close before the batched save timer runs. The new owner must hydrate after the flush.
  await owner.getByText('Gather Berries').click();
  await owner.close({ runBeforeUnload: true });
  await other.waitForFunction(key => {
    const snapshot = JSON.parse(localStorage.getItem(key)!);
    return JSON.parse(snapshot.records['berry-storage']).state.berries === 2;
  }, saveKey);
  await retry.click();
  await other.getByTitle('Resume').waitFor();
  await expect(other.getByTestId('berry-count-header')).toHaveText('2.00');
  await other.getByText('Gather Berries').click();
  await other.reload();
  await other.getByTitle('Resume').waitFor();
  await expect(other.getByTestId('berry-count-header')).toHaveText('3.00');
});

test('recover a damaged roster and offer its original record for download', async ({ page, saveKey }) => {
  await page.goto('./');
  await page.getByTitle('Pause').click();
  for (let i = 0; i < 3; i++) await page.getByText('Gather Berries').click();
  await page.reload();
  await expect(page.getByTitle('Resume')).toBeVisible();
  const raw = '{"state":{"beavers":null},"version":0}';
  await page.evaluate(([key, value]) => {
    const snapshot = JSON.parse(localStorage.getItem(key)!);
    snapshot.records['beaver-storage'] = value;
    localStorage.setItem(key, JSON.stringify(snapshot));
  }, [saveKey, raw]);
  await page.reload();
  await page.getByText(/Recovered your colony/).waitFor();
  const link = await page.getByText('Download original records').getAttribute('href');
  expect(JSON.parse(decodeURIComponent(link!.split(',')[1]))['beaver-storage']).toBe(raw);
  await expect(page.getByTestId('beaver-count-header')).toHaveCount(0);
  await expect(page.getByTestId('berry-count-header')).toHaveText('3.00');
  await page.getByTitle('Resume').click();
  await page.getByTitle('Pause').waitFor();
});

test('retry a quota failure without losing the previous snapshot', async ({ page, saveKey }) => {
  await page.goto('./');
  await page.getByTitle('Pause').click();
  await page.reload();
  await page.getByTitle('Resume').waitFor();
  // Fill only this disposable context, leaving no room for a new berry record.
  const previous = await page.evaluate(key => {
    for (let size = 2 ** 22; size >= 1; size /= 2) {
      try {
        localStorage.setItem('filler-' + size, 'x'.repeat(size));
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== 'QuotaExceededError') throw error;
      }
    }
    return localStorage.getItem(key);
  }, saveKey);
  await page.getByText('Gather Berries').click();
  await page.getByText(/Browser storage is full/).waitFor();
  expect(previous).not.toBeNull();
  expect(await page.evaluate(key => localStorage.getItem(key), saveKey)).toBe(previous);
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('filler-')) localStorage.removeItem(key);
    }
  });
  await page.getByRole('button', { name: 'Retry save' }).click();
  await page.getByRole('alert').waitFor({ state: 'hidden' });

  await page.reload();
  await expect(page.getByTestId('berry-count-header')).toHaveText('1.00');
});

test('denied storage blocks startup until access returns', async ({ page }) => {
  await page.goto('./');
  await page.getByTitle('Pause').click();
  await page.getByText('Gather Berries').click();
  // Deny the getter itself for one page load, then restore access.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('denyOnce')) {
      sessionStorage.removeItem('denyOnce');
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Denied', 'SecurityError'); },
      });
    }
  });
  await page.evaluate(() => sessionStorage.setItem('denyOnce', '1'));
  await page.reload();
  await page.getByText(/Cannot read the colony save/).waitFor();
  await expect(page.getByText('Gather Berries')).toHaveCount(0);
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByTitle('Resume').waitFor();
  await expect(page.getByTestId('berry-count-header')).toHaveText('1.00');
});
