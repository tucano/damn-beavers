// Run with Chrome and playwright-core. Seed a winter colony in a disposable profile.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function verify(page, url) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T10:00:05Z'));
  await page.addInitScript(() => {
    if (localStorage.getItem('damn-beavers:save:v1')) return;
    const seed = (key, state, version = 0) =>
      localStorage.setItem(key, JSON.stringify({ state, version }));
    seed('time-storage', { ticks: 990, isPaused: true }, 1);
    seed('berry-field-storage', { berryFields: 5 });
    seed('lodge-storage', { lodges: 1 });
    seed('beaver-storage', { beavers: [
      { name: 'Ash', health: 100, age: 99, birthday: 0, job: 'woodGnawer' },
      { name: 'Fir', health: 100, age: 99, birthday: 0 },
    ] });
  });
  const click = title => page.getByTitle(title, { exact: true }).evaluate(button => button.click());
  const checkHealth = async expected => {
    for (const index of [0, 1]) {
      await page.getByTestId('beaver-item-' + index).getByText(expected, { exact: true }).waitFor();
    }
  };
  await page.goto(url);
  const warning = page.getByRole('alert');
  assert.match(await warning.innerText(), /92.65% of a full ration and lose 0.037 health/);
  await click('Resume');
  await page.clock.runFor(1000);
  await click('Pause');
  await checkHealth('99.63%');
  assert.equal(await warning.count(), 0);
  const recovery = page.getByText(/Full rations.*recover up to 0.05 health/);
  await recovery.waitFor();
  await click('Resume');
  await page.clock.runFor(400);
  await click('Pause');
  await checkHealth('99.83%');
  await page.reload();
  await page.getByTitle('Resume').waitFor();
  await page.clock.runFor(1000);
  await checkHealth('99.83%');
  await recovery.waitFor();
  await click('Resume');
  await page.clock.runFor(600);
  await click('Pause');
  await checkHealth('100%');
  assert.equal(await recovery.count(), 0);
  assert.equal(await page.getByTestId('berry-count-header').innerText(), '30.25');
  assert.deepEqual(errors, []);
  console.log(url, 'winter rations, spring healing, pause, reload and health cap passed');
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const urls = process.argv.slice(2);
    if (!urls.length) urls.push('http://localhost:5173/damn-beavers/');
    for (const url of urls) {
      const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
      page.setDefaultTimeout(5000);
      await verify(page, url);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
