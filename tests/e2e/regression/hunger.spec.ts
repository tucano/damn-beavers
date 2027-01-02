import { test, expect, saveSnapshot } from '../fixtures/game.fixture';
import { GAME_TICK_TIME, TICKS_PER_DAY, WINTER_DAYS } from '../../../src/config/game';

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page, saveKey }) => {
  const value = saveSnapshot({
    'time-storage': { ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY, isPaused: true },
    'berry-bush-storage': { berryBushes: 5 },
    'lodge-storage': { lodges: 1 },
    'beaver-storage': { beavers: [
      { name: 'Ash', health: 100, age: 99, birthday: 0, job: 'woodGnawer' },
      { name: 'Fir', health: 100, age: 99, birthday: 0 },
    ] },
  });
  await page.addInitScript(({ key, value }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, { key: saveKey, value });
});

test('winter shortages and fractional spring recovery survive reload', async ({ game, page }) => {
  async function advance(ticks: number, health: string) {
    await game.button(/^Resume$/).click();
    await page.clock.runFor(ticks * GAME_TICK_TIME);
    await game.button(/^Pause$/).click();
    await checkHealth(health);
  }
  async function checkHealth(health: string) {
    await expect(page.getByTestId('beaver-item-0').getByText('100%', { exact: true })).toBeVisible();
    await expect(page.getByTestId('beaver-item-1').getByText(health, { exact: true })).toBeVisible();
  }
  const warning = page.getByRole('alert');
  const recovery = page.getByText(/Full rations.*recover up to 0\.025 health/);
  if (test.info().project.name === 'development') {
    await expect(warning).toContainText('Full meals next tick · 1 / 2 beavers');
  }
  await advance(TICKS_PER_DAY, '98.29%');
  await expect(warning).toHaveCount(0);
  if (test.info().project.name === 'development') await expect(recovery).toBeVisible();
  await advance(4, '98.39%');
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await game.advanceDays(1);
  await checkHealth('98.39%');
  if (test.info().project.name === 'development') await expect(recovery).toBeVisible();
  await advance(65, '100%');
  await expect(recovery).toHaveCount(0);
  await expect(page.getByTestId('berry-count-header')).toHaveText('86.25');
});
