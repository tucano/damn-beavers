import { expect, test as base, type Page } from '@playwright/test';
import { GAME_TICK_TIME, TICKS_PER_DAY } from '../../src/config/game';

export const saveKey = 'damn-beavers:save:v1';

type Colony = {
  berries?: number;
  fields?: number;
  lodges?: number;
  residents?: string[];
};

function snapshot({ berries = 0, fields = 0, lodges = 0, residents = [] }: Colony) {
  const record = (state: object) => JSON.stringify({ state, version: 0 });
  return JSON.stringify({
    'berry-storage': record({ berries }),
    'berry-field-storage': record({ berryFields: fields }),
    'lodge-storage': record({ lodges }),
    'beaver-storage': record({
      beavers: residents.map(name => ({ name, health: 100, age: 0, birthday: 0 })),
    }),
  });
}

function createGame(page: Page) {
  const button = (name: RegExp) => page.getByRole('button', { name });
  return {
    button,
    stat: (resource: string) => page.getByTestId(resource + '-count-stats'),
    jobs: page.getByRole('heading', { name: 'Job Board' }),
    async gather(count: number) {
      for (let i = 0; i < count; i++) await button(/Gather Berries/).click();
    },
    advanceDays: (days: number) => page.clock.runFor(days * TICKS_PER_DAY * GAME_TICK_TIME),
  };
}

export type Game = ReturnType<typeof createGame>;

export const test = base.extend<{ game: Game; colony: Colony | undefined; expandedLayout: boolean }>({
  expandedLayout: [true, { option: true }],
  colony: [undefined, { option: true }],
  // Seed the context once so a reload always reads the game's own save.
  storageState: async ({ baseURL, colony, expandedLayout }, provide) => {
    await provide({
      cookies: [],
      origins: [{
        origin: new URL(baseURL!).origin,
        localStorage: [
          ...(colony ? [{ name: saveKey, value: snapshot(colony) }] : []),
          ...(expandedLayout ? [{ name: 'damn-beavers:panel-preferences', value: JSON.stringify([
            'dev-controls', 'activity-log', 'your-beavers', 'statistics', 'riverbank-projects', 'job-board', 'welcome-back',
          ]) }] : []),
        ],
      }],
    });
  },
  context: async ({ context }, provide) => {
    const errors: string[] = [];
    context.on('weberror', event => errors.push(event.error().message));
    await provide(context);
    expect(errors).toEqual([]);
  },
  game: async ({ page }, provide, info) => {
    await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T10:00:05Z'));
    await page.goto('./');
    const game = createGame(page);
    await expect(game.button(/Gather Berries/)).toBeVisible();
    await expect(page.getByText('Dev Controls')).toHaveCount(info.project.name === 'development' ? 1 : 0);
    await provide(game);
  },
});

export { expect };
