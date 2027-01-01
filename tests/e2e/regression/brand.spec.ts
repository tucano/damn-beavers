import { test, expect } from '../fixtures/game.fixture';

for (const [density, width] of [[1, 1280], [2, 768], [3, 390]]) {
  test.describe(`Brand at ${density}x`, () => {
    test.use({ deviceScaleFactor: density, viewport: { width, height: 800 } });

    test('loads only the matching logo and decodes the favicon', async ({ page }) => {
      const images: string[] = [];
      page.on('request', request => {
        if (request.resourceType() === 'image' && request.url().includes('damn-beavers-')) {
          images.push(request.url());
        }
      });
      await page.goto('./');
      await expect(page).toHaveTitle('Damn Beavers');
      const logo = page.getByRole('img', { name: 'Damn Beavers' });
      await expect(logo).toBeVisible();
      const actual = await logo.evaluate(async (image: HTMLImageElement) => {
        await image.decode();
        return { src: image.currentSrc, width: image.offsetWidth, height: image.offsetHeight };
      });
      const src = new URL(`damn-beavers-${density * 192}.webp`, page.url()).href;
      const cssWidth = width < 640 ? 144 : 176;
      expect(actual).toEqual({ src, width: cssWidth, height: Math.round(cssWidth * 80 / 192) });
      expect(images).toEqual([src]);
      const icon = await page.locator('link[rel="icon"]').evaluate(async (link: HTMLLinkElement) => {
        const image = new Image();
        image.src = link.href;
        await image.decode();
        return link.href;
      });
      expect(icon).toBe(new URL('favicon.svg', page.url()).href);
    });
  });
}
