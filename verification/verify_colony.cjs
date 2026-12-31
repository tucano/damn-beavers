// Run with Chrome and playwright-core against a local production preview.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function verify(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T10:00:05Z'));
  await page.goto(process.argv[2] || 'http://localhost:4173/damn-beavers/');
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const click = async name => {
    const target = button(name);
    assert.ok(await target.isEnabled(), String(name));
    await target.evaluate(element => element.click());
  };
  const stat = name => page.getByTestId(name + '-count-stats').innerText();
  await button(/Gather Berries/).waitFor();
  assert.equal(await page.getByText('Dev Controls').count(), 0);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const bounds = await button(/Gather Berries/).boundingBox();
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 800, 'Gather outside viewport at ' + width);
    assert.ok(await button(/Gather Berries/).evaluate(el => {
      const box = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    }));
    console.log('Gather visible at', width, 'px, top', Math.round(bounds.y));
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByText('+3.15 berries/day this season').waitFor();
  await page.getByText('Room for 2 more beavers').waitFor();
  await click('Pause');
  for (let i = 0; i < 80; i++) await click(/Gather Berries/);
  for (let i = 0; i < 6; i++) await click(/Berry Field/);
  assert.equal(await stat('berry-field'), '6');
  assert.equal(await stat('berry'), '1.00');
  await click('Resume');
  await page.clock.runFor(200000);
  await click('Pause');
  assert.equal(await stat('berry'), '7561.00');
  for (let i = 0; i < 50; i++) await click(/Gnaw Wood/);
  assert.equal(await stat('wood'), '50.00');
  await click(/Lodge/);
  assert.equal(await stat('wood'), '0.00');
  assert.equal(await stat('lodge'), '1');
  await click('Resume');
  for (let i = 0; i < 30 && await stat('beaver') === '0'; i++) await page.clock.runFor(5000);
  await click('Pause');
  await click('Assign 1 Wood Gnawer');
  await page.getByTestId('beaver-item-0').getByText('Wood Gnawer').waitFor();
  await click('Resume');
  await page.clock.runFor(1000);
  await click('Pause');
  assert.equal(await stat('wood'), '0.18');
  const berries = await stat('berry');
  await page.reload();
  await button('Resume').waitFor();
  await page.clock.runFor(2000);
  assert.equal(await stat('berry'), berries);
  assert.equal(await stat('wood'), '0.18');
  assert.equal(await stat('lodge'), '1');
  assert.ok(await button('Unassign 1 Wood Gnawer').isEnabled());
  assert.deepEqual(errors, []);
  console.log('Production colony checks passed');
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await verify(await browser.newPage({ viewport: { width: 390, height: 800 } }));
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
