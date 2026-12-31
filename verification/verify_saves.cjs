// Run with Chrome and playwright-core installed. The context has its own local storage.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const saveKey = 'damn-beavers:save:v1';

async function verify(context, url) {
  const errors = [];
  context.on('weberror', event => errors.push(event.error().message));
  const owner = await context.newPage();
  const other = await context.newPage();
  const retry = other.getByRole('button', { name: 'Try again' });
  const blocked = other.getByText(/Another tab controls/);

  await owner.goto(url);
  await owner.getByTitle('Pause').click();
  await other.goto(url);
  await blocked.waitFor();
  assert.equal(await other.getByText('Gather Berries').count(), 0);

  await owner.getByText('Gather Berries').click();
  await owner.reload();
  await owner.getByTitle('Resume').waitFor();
  assert.equal(await owner.getByTestId('berry-count-header').innerText(), '1.00');
  await retry.click();
  await blocked.waitFor();

  // Close before the batched save timer runs. The new owner must hydrate after the flush.
  await owner.getByText('Gather Berries').click();
  await owner.close({ runBeforeUnload: true });
  await other.waitForFunction(key => {
    const snapshot = JSON.parse(localStorage.getItem(key));
    return JSON.parse(snapshot['berry-storage']).state.berries === 2;
  }, saveKey);
  await retry.click();
  await other.getByTitle('Resume').waitFor();
  assert.equal(await other.getByTestId('berry-count-header').innerText(), '2.00');
  await other.getByText('Gather Berries').click();
  await other.reload();
  await other.getByTitle('Resume').waitFor();
  assert.equal(await other.getByTestId('berry-count-header').innerText(), '3.00');

  const raw = '{"state":{"beavers":null},"version":0}';
  await other.evaluate(([key, value]) => {
    const snapshot = JSON.parse(localStorage.getItem(key));
    snapshot['beaver-storage'] = value;
    localStorage.setItem(key, JSON.stringify(snapshot));
  }, [saveKey, raw]);
  await other.reload();
  await other.getByText(/Recovered your colony/).waitFor();
  const link = await other.getByText('Download original records').getAttribute('href');
  assert.equal(JSON.parse(decodeURIComponent(link.split(',')[1]))['beaver-storage'], raw);
  assert.equal(await other.getByTestId('beaver-count-header').innerText(), '0');
  assert.equal(await other.getByTestId('berry-count-header').innerText(), '3.00');
  await other.getByTitle('Resume').click();
  await other.getByTitle('Pause').waitFor();
  assert.deepEqual(errors, []);
}

async function verifyFailures(context, url) {
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.getByTitle('Pause').click();
  await page.reload();
  await page.getByTitle('Resume').waitFor();
  // Fill only this disposable context, leaving no room for a new berry record.
  const previous = await page.evaluate(key => {
    for (let size = 2 ** 22; size >= 1; size /= 2) {
      try {
        localStorage.setItem('filler-' + size, 'x'.repeat(size));
      } catch (error) {
        if (error.name !== 'QuotaExceededError') throw error;
      }
    }
    return localStorage.getItem(key);
  }, saveKey);
  await page.getByText('Gather Berries').click();
  await page.getByText(/Browser storage is full/).waitFor();
  assert.equal(await page.evaluate(key => localStorage.getItem(key), saveKey), previous);
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('filler-')) localStorage.removeItem(key);
    }
  });
  await page.getByRole('button', { name: 'Retry save' }).click();
  await page.getByRole('alert').waitFor({ state: 'hidden' });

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
  assert.equal(await page.getByText('Gather Berries').count(), 0);
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByTitle('Resume').waitFor();
  assert.equal(await page.getByTestId('berry-count-header').innerText(), '1.00');
  assert.deepEqual(errors, []);
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const urls = process.argv.slice(2);
    if (!urls.length) urls.push('http://localhost:5173/damn-beavers/');
    for (const url of urls) {
      const context = await browser.newContext();
      await verify(context, url);
      await context.close();
      const isolated = await browser.newContext();
      await verifyFailures(isolated, url);
      await isolated.close();
      console.log('Save checks passed', url);
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
