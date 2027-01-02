import { DEFAULT_GAME_CONFIG } from '../../../src/config/game';
import { test, expect, type Game } from '../fixtures/game.fixture';

test.use({ colony: { lodges: 1, berries: 4290, bushes: 6, residents: ['Ash', 'Fir'] } });

async function fundSurvey(game: Game, remainingWood = '0.60') {
  await game.button(/Convert surplus/).click();
  await game.button(/Build Workshop/).click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.WORKSHOP_BUILD_DAYS);
  const survey = game.button(/Survey Riverbank/);
  await expect(survey).toBeDisabled();
  await game.button(/^Assign all Mud Diggers$/).click();
  await game.advanceDays(2);
  await game.button(/^Unassign all Mud Diggers$/).click();
  await survey.click();
  await expect(game.stat('wood')).toHaveText(remainingWood);
  await game.button(/^Assign all Surveyors$/).click();
}

test('survey work survives pause and reload and releases both workers', async ({ game, page }) => {
  await page.addInitScript(() => { Math.random = () => 0.5; });
  await page.setViewportSize({ width: 390, height: 800 });
  await fundSurvey(game);
  await game.advanceDays(2);
  await game.button(/^Pause$/).click();
  await page.reload();
  await game.advanceDays(10);
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '40');
  await game.button(/^Resume$/).click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.SURVEY_DAYS / 2 - 2);
  await expect(page.getByText('Riverbank surveyed', { exact: true })).toBeVisible();
  await expect(game.button(/^Assign all Surveyors$/)).toHaveCount(0);
  await expect(game.button(/^Assign all Wood Gnawers$/)).toBeEnabled();
});

test.describe('irrigation after surveying', () => {
  test.use({ colony: { lodges: 1, berries: 6290, bushes: 6, residents: ['Ash', 'Fir'] } });

  test('research irrigation and keep irrigators assigned on reload', async ({ game, page }) => {
    await page.evaluate(() => { Math.random = () => 0.5; });
    await fundSurvey(game, '20.60');
    await game.advanceDays(DEFAULT_GAME_CONFIG.SURVEY_DAYS / 2);
    await game.button(/^Assign all Researchers$/).click();
    await game.advanceDays(8);
    await game.button(/^Unassign all Researchers$/).click();
    await expect(page.getByText('20.00 Science', { exact: true })).toBeVisible();
    await game.button(/Research Irrigation/).click();
    await game.button(/^Assign all Mud Diggers$/).click();
    await game.advanceDays(3);
    await game.button(/^Unassign all Mud Diggers$/).click();
    await game.button(/^Assign all Irrigators$/).click();
    await page.reload();
    await expect(game.stat('berry')).toHaveText('187.50');
    await expect(game.button(/^Unassign all Irrigators$/)).toBeEnabled();
    await expect(page.getByText('Bushes equipped for irrigation · 0 / 6')).toBeVisible();
    await game.advanceDays(1);
    await expect(page.getByText('Bushes equipped for irrigation · 6 / 6')).toBeVisible();
    expect(await game.balance('wood')).toBeCloseTo(8);
    expect(await game.balance('mud')).toBeCloseTo(1.5);
    await page.reload();
    await expect(page.getByText('Bushes equipped for irrigation · 6 / 6')).toBeVisible();
    if (test.info().project.name === 'development') {
      await expect(page.getByText('+37.80 − 19.00')).toBeVisible();
    }
    await expect(game.stat('berry')).toHaveText('204.41');
  });
});
