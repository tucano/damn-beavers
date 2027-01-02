import { DEFAULT_GAME_CONFIG } from '../../../src/config/game';
import { test, expect } from '../fixtures/game.fixture';

test.use({ colony: { lodges: 1, berries: 2690, bushes: 6, residents: ['Ash', 'Fir'] } });

test('build a workshop once and keep its boost on reload', async ({ game, page }) => {
  if (test.info().project.name === 'development') {
    await expect(page.getByText('Current residents (2)', { exact: false })).toContainText('10.00 berries needed');
  }
  await expect(game.button(/Lodge/)).toHaveAccessibleDescription(/Daily shortfall: 19.10 berries/);
  const workshop = game.button(/Build Workshop/);
  await expect(workshop).toBeDisabled();
  await game.button(/Convert surplus/).click();
  await workshop.click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.WORKSHOP_BUILD_DAYS);
  await expect(game.stat('wood')).toHaveCount(0);
  await game.button(/^Assign all Wood Gnawers$/).click();
  await page.reload();
  await expect(page.getByText(/Workshop built/)).toBeVisible();
  await expect(workshop).toHaveCount(0);
  await expect(page.getByText('+0.72 Wood / day')).toBeVisible();
  await game.advanceDays(1);
  await expect(game.stat('wood')).toHaveText('0.72');
});

test('dig mud and protect a winter bush across reload', async ({ game, page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(game.button(/^Assign 1 Mud Digger$/)).toHaveCount(0);
  await game.button(/Convert surplus/).click();
  await game.button(/Build Workshop/).click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.WORKSHOP_BUILD_DAYS);
  await expect(page.getByText(/One digger needs/)).toContainText('0.60 wood');
  await game.button(/^Assign 1 Mud Digger$/).click();
  await expect(game.button(/Protect Bush/)).toBeDisabled();
  await expect(page.getByText('Digging paused for wood.')).toBeVisible();
  await game.button(/^Assign 1 Wood Gnawer$/).click();
  await game.advanceDays(6);
  const counter = page.getByTestId('mud-count-header');
  await expect(counter).toHaveText('7.50');
  await expect(game.stat('wood')).toHaveText('1.56');
  await expect(page.getByText('Mud 7.50')).toBeVisible();
  await game.button(/Protect Bush/).click();
  await game.advanceDays(DEFAULT_GAME_CONFIG.RIVERBANK_BUILD_DAYS);
  await expect(counter).toHaveText('1.25');
  await page.reload();
  await expect(game.button(/Protect Bush/)).toContainText('8.75 Mud');
  await expect(page.getByText('Protected bushes 1/6')).toBeVisible();
  await expect(page.getByText('Mud 1.25')).toBeVisible();
  if (test.info().project.name === 'development') {
    await expect(page.getByText('+22.05 − 19.00')).toBeVisible();
  }
  await expect(page.getByTestId('beaver-item-0')).toContainText('Mud Digger');
  await game.advanceDays(1);
  await expect(counter).toHaveText('2.50');
  await expect(page.getByText('Mud 2.50')).toBeVisible();
  await expect(game.stat('berry')).toHaveText('192.15');
  await game.button(/^Unassign all Mud Diggers$/).click();
  await expect(game.button(/^Assign all Wood Gnawers$/)).toBeEnabled();
});
