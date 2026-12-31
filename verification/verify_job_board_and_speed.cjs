// With Chrome and playwright-core installed, run against the Vite dev server.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function verify(page) {
  await page.goto(process.argv[2] || 'http://localhost:5173/damn-beavers/');
  await page.getByTitle('Pause').click();
  const button = name => page.getByRole('button', { name, exact: true });
  const jobs = page.getByRole('heading', { name: 'Job Board' });
  async function buildFirstLodge() {
    for (let i = 0; i < 5; i++) await button('+10 Wood').click();
    assert.equal(await jobs.count(), 0);
    await page.getByRole('button', { name: /Lodge/ }).click();
    await jobs.waitFor();
  }
  assert.equal(await page.getByText(/\bmud\b/i).count(), 0);
  for (let i = 0; i < 10; i++) await button('+ Beaver').click();
  await buildFirstLodge();
  await button('Assign 5 Wood Gnawers').click();
  const board = page.getByRole('group', { name: 'Wood Gnawer' });
  const controls = board.getByRole('button');
  assert.equal(await controls.count(), 6);

  for (const width of [320, 390, 768, 900, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const bounds = await board.evaluate(row => {
      const box = row.getBoundingClientRect();
      return Array.from(row.querySelectorAll('button'), button => {
        const rect = button.getBoundingClientRect();
        return rect.left >= box.left && rect.right <= box.right && rect.right <= innerWidth
          && rect.top >= box.top && rect.bottom <= box.bottom && rect.width > 0;
      });
    });
    assert.ok(bounds.every(Boolean), 'Job controls outside the row at ' + width + 'px');
    await controls.first().focus();
    for (let i = 0; i < 6; i++) {
      if (i) await page.keyboard.press('Tab');
      assert.ok(await controls.nth(i).evaluate(el => el === document.activeElement));
    }
    await page.keyboard.press('Enter');
    await board.getByText('+1.80 Wood / day').waitFor();
    await button('Unassign 5 Wood Gnawers').click();
    await board.getByText('+0.90 Wood / day').waitFor();
    console.log('Job controls passed at', width);
  }

  async function reset(label, accept) {
    let prompted = false;
    page.once('dialog', async dialog => {
      prompted = dialog.type() === 'confirm';
      if (accept) await dialog.accept();
      else await dialog.dismiss();
    });
    await button(label).click();
    assert.ok(prompted, label + ' needs confirmation');
  }

  await reset('Reset All', false);
  assert.equal(await page.getByTestId('beaver-count-header').innerText(), '10');
  await reset('Reset All', true);
  assert.equal(await page.getByTestId('beaver-count-header').innerText(), '0');
  await page.getByTitle('Pause').click();
  assert.equal(await jobs.count(), 0);
  await button('100x Speed').click();
  const result = await page.evaluate(async () => {
    const calendar = () => document.querySelector('header .font-mono').textContent;
    const start = calendar();
    const t = performance.now();
    document.querySelector('[title="Resume"]').click();
    await new Promise(resolve => setTimeout(resolve, 1100));
    document.querySelector('[title="Pause"]').click();
    return { start, end: calendar(), ms: performance.now() - t };
  });
  const day = label => {
    const [, year, season, date] = label.match(/Year (\d+) - (\w+) - Day (\d+)/);
    return (year - 1) * 400 + ['Winter', 'Spring', 'Summer', 'Autumn'].indexOf(season) * 100 + Number(date);
  };
  const elapsedDays = day(result.end) - day(result.start);
  console.log('100x Speed:', elapsedDays, 'days in', result.ms, 'ms');
  assert.ok(Math.abs(elapsedDays - result.ms / 10) < 6);
  await button('+ Beaver').click();
  await buildFirstLodge();
  await button('Assign 1 Wood Gnawer').click();
  await button('+1000 Berries').click();
  await reset('Reset Time', false);
  await page.getByText(result.end, { exact: true }).waitFor();
  await reset('Reset Time', true);
  await page.reload();
  await page.getByTitle('Resume').waitFor();
  await page.getByText('Year 1 - Winter - Day 1', { exact: true }).waitFor();
  assert.equal(await page.getByTestId('berry-count-header').innerText(), '1000.00');
  assert.ok(await button('Unassign 1 Wood Gnawer').isEnabled());
  const worker = await page.evaluate(() => {
    const snapshot = JSON.parse(localStorage.getItem('damn-beavers:save:v1'));
    return JSON.parse(snapshot['beaver-storage']).state.beavers[0];
  });
  assert.equal(worker.birthday, 0);
  console.log('Both reset confirmations, cancellation and reload passed');
  await button('1x Speed').click();
  await page.waitForTimeout(150);
  await page.getByText('Year 1 - Winter - Day 1', { exact: true }).waitFor();
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await verify(page);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
