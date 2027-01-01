import { test, expect, type Game } from '../fixtures/game.fixture';

test.use({ colony: { lodges: 1, berries: 4170, fields: 6, residents: ['Ash', 'Fir'] } });

async function fundSurvey(game: Game, remainingWood = '0.00') {
  await game.button(/Convert surplus/).click();
  await game.button(/Build Workshop/).click();
  const survey = game.button(/Survey Riverbank/);
  await expect(survey).toBeDisabled();
  await game.button(/^Assign all Mud Diggers$/).click();
  await game.advanceDays(2);
  await game.button(/^Unassign all Mud Diggers$/).click();
  await survey.click();
  if (remainingWood === '0.00') await expect(game.stat('wood')).toHaveCount(0);
  else await expect(game.stat('wood')).toHaveText(remainingWood);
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

test.describe('research after surveying', () => {
  test.use({ colony: { lodges: 1, berries: 6170, fields: 6, residents: ['Ash', 'Fir'] } });

  test('research both branches, irrigate and safeguard loose berries', async ({ game, page }) => {
    await fundSurvey(game, '20.00');
    await game.advanceDays(5);
    await game.button(/^Assign all Researchers$/).click();
    await expect(game.button(/Build Food Store/)).toBeDisabled();
    await game.advanceDays(8);
    await game.button(/^Unassign all Researchers$/).click();
    await expect(page.getByText('20.00 Science', { exact: true })).toBeVisible();
    await game.button(/Build Food Store/).click();
    await game.button(/Research Irrigation/).click();
    await game.button(/^Assign all Irrigators$/).click();
    await game.button(/Store up to/).click();
    await expect(game.stat('berry')).toHaveText('0.00');
    await expect(game.button(/Gnaw Wood/)).toBeDisabled();
    await page.reload();
    await expect(page.getByText(/Food Store · 198.50/)).toBeVisible();
    if (test.info().project.name === 'development') {
      await expect(page.getByText('+37.80 − 17.00')).toBeVisible();
    }
    await game.advanceDays(1);
    await expect(game.stat('berry')).toHaveText('20.80');
    await game.button(/Withdraw all/).click();
    await expect(game.stat('berry')).toHaveText('219.30');
  });
});
