import { test, expect, saveKey } from '../fixtures/game.fixture';
import { GAME_TICK_TIME, TICKS_PER_DAY, WINTER_DAYS } from '../../../src/config/game';

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ key, ticks }) => {
    if (localStorage.getItem(key)) return;
    const seed = (name: string, state: object, version = 0) =>
      localStorage.setItem(name, JSON.stringify({ state, version }));
    seed('time-storage', { ticks, isPaused: true }, 1);
    seed('berry-field-storage', { berryFields: 5 });
    seed('lodge-storage', { lodges: 1 });
    seed('beaver-storage', { beavers: [
      { name: 'Ash', health: 100, age: 99, birthday: 0, job: 'woodGnawer' },
      { name: 'Fir', health: 100, age: 99, birthday: 0 },
    ] });
  }, { key: saveKey, ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY });
});

test('winter shortages and fractional spring recovery survive reload', async ({ game, page }) => {
  async function advance(ticks: number, health: string) {
    await game.button(/^Resume$/).click();
    await page.clock.runFor(ticks * GAME_TICK_TIME);
    await game.button(/^Pause$/).click();
    await checkHealth(health);
  }
  async function checkHealth(health: string) {
    for (const index of [0, 1]) {
      await expect(page.getByTestId('beaver-item-' + index).getByText(health, { exact: true })).toBeVisible();
    }
  }
  const warning = page.getByRole('alert');
  const recovery = page.getByText(/Full rations.*recover up to 0.05 health/);
  if (test.info().project.name === 'development') {
    await expect(warning).toContainText('92.65% of a full ration and lose 0.037 health');
  }
  await advance(TICKS_PER_DAY, '99.63%');
  await expect(warning).toHaveCount(0);
  if (test.info().project.name === 'development') await expect(recovery).toBeVisible();
  await advance(4, '99.83%');
  await page.reload();
  await expect(game.button(/^Resume$/)).toBeVisible();
  await game.advanceDays(1);
  await checkHealth('99.83%');
  if (test.info().project.name === 'development') await expect(recovery).toBeVisible();
  await advance(6, '100%');
  await expect(recovery).toHaveCount(0);
  await expect(page.getByTestId('berry-count-header')).toHaveText('30.25');
});
