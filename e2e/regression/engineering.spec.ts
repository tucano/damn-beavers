import { test, expect, type Game } from '../fixtures/game.fixture';

test.use({ colony: { lodges: 1, berries: 4170, fields: 6, residents: ['Ash', 'Fir'] } });

async function fundSurvey(game: Game) {
  await game.button(/Convert surplus/).click();
  await game.button(/Build Workshop/).click();
  const survey = game.button(/Survey Riverbank/);
  await expect(survey).toBeDisabled();
  await game.button(/^Assign all Mud Diggers$/).click();
  await game.advanceDays(2);
  await game.button(/^Unassign all Mud Diggers$/).click();
  await survey.click();
  await expect(game.stat('wood')).toHaveText('0.00');
  await game.button(/^Assign all Surveyors$/).click();
}

test('survey work survives pause and reload and releases both workers', async ({ game, page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await fundSurvey(game);
  await game.advanceDays(2);
  await game.button(/^Pause$/).click();
  await page.reload();
  await game.advanceDays(10);
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '40');
  await game.button(/^Resume$/).click();
  await game.advanceDays(3);
  await expect(page.getByText('Riverbank surveyed', { exact: true })).toBeVisible();
  await expect(game.button(/^Assign all Surveyors$/)).toHaveCount(0);
  await expect(game.button(/^Assign all Wood Gnawers$/)).toBeEnabled();
});
