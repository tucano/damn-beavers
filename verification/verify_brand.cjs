// Run with Chrome and playwright-core against a Vite server or local preview.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function verify(browser, url, density, width) {
  const page = await browser.newPage({ deviceScaleFactor: density, viewport: { width, height: 800 } });
  const images = [];
  page.on('request', request => {
    if (request.resourceType() === 'image') images.push(request.url());
  });
  await page.goto(url);
  const logo = page.getByRole('img', { name: 'Damn Beavers' });
  await logo.waitFor();
  const actual = await logo.evaluate(async image => {
    await image.decode();
    return { src: image.currentSrc, width: image.offsetWidth, height: image.offsetHeight };
  });
  const expected = new URL(`damn-beavers-${density * 192}.webp`, url).href;
  assert.equal(actual.src, expected);
  assert.equal(actual.width, width < 640 ? 144 : 176);
  assert.equal(actual.height, Math.round(actual.width * 80 / 192));
  assert.deepEqual(images.filter(src => src.includes('damn-beavers-')), [expected]);
  assert.equal(await page.title(), 'Damn Beavers');
  const icon = await page.locator('link[rel="icon"]').evaluate(async link => {
    const image = new Image();
    image.src = link.href;
    await image.decode();
    return link.href;
  });
  assert.equal(icon, new URL('favicon.svg', url).href);
  console.log(url, density + 'x', actual.width + 'px', 'logo and favicon passed');
  await page.close();
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const urls = process.argv.slice(2);
    if (!urls.length) urls.push('http://localhost:5173/damn-beavers/');
    for (const url of urls) {
      for (const [density, width] of [[1, 1280], [2, 768], [3, 390]]) {
        await verify(browser, url, density, width);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
