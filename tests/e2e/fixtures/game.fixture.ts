import { expect, test as base, type Page } from '@playwright/test';
import { GAME_TICK_TIME, MAX_BEAVER_HEALTH, SURVEY_WORK, TICKS_PER_DAY } from '../../../src/config/game';
import { environmentFor, PROJECT_SAVE_VERSION, SAVE_FORMAT_VERSION } from '../../../src/config/runtime';

type Colony = {
  days?: number;
  wood?: number;
  mud?: number;
  buildings?: Partial<Record<'berries' | 'wood' | 'mud' | 'science', number>>;
  surveyed?: boolean;
  berries?: number;
  bushes?: number;
  lodges?: number;
  residents?: string[];
};

export function saveSnapshot(states: Record<string, object>) {
  const records = Object.entries(states).map(([key, state]) => [
    key, JSON.stringify({ state, version: key === 'project-storage' ? PROJECT_SAVE_VERSION : 0 }),
  ]);
  return JSON.stringify({ version: SAVE_FORMAT_VERSION, records: Object.fromEntries(records) });
}

function snapshot({ wood = 0, mud = 0, buildings, days = 0, surveyed, berries = 0, bushes = 0, lodges = 0, residents = [] }: Colony) {
  return saveSnapshot({
    'time-storage': { ticks: days * TICKS_PER_DAY, isPaused: false },
    ...(surveyed && { 'project-storage': { workshop: true, survey: SURVEY_WORK } }),
    'wood-storage': { wood },
    'mud-storage': { mud },
    ...(buildings && { 'capacity-storage': { buildings: { berries: 0, wood: 0, mud: 0, science: 0, ...buildings } } }),
    'berry-storage': { berries },
    'berry-bush-storage': { berryBushes: bushes },
    'lodge-storage': { lodges },
    'beaver-storage': {
      beavers: residents.map(name => ({ name, health: MAX_BEAVER_HEALTH, age: 0, birthday: 0 })),
    },
  });
}

function createGame(page: Page) {
  const button = (name: RegExp) => page.getByRole('button', { name })
    .and(page.locator('button:not([data-debug-buildings] button)'));
  return {
    button,
    stat: (resource: string) => page.getByTestId(resource + '-count-header'),
    async balance(resource: string) {
      const counter = page.getByTestId(resource + '-count-header');
      return await counter.count() ? Number((await counter.innerText()).replace('<', '')) : 0;
    },
    jobs: page.getByRole('heading', { name: 'Job Board' }),
    async gather(count: number) {
      for (let i = 0; i < count; i++) await button(/Gather Berries/).click();
    },
    advanceDays: (days: number) => page.clock.runFor(days * TICKS_PER_DAY * GAME_TICK_TIME),
  };
}

export type Game = ReturnType<typeof createGame>;

export const test = base.extend<{ game: Game; saveKey: string; colony: Colony | undefined }>({
  // eslint-disable-next-line no-empty-pattern -- Playwright requires destructured fixture arguments.
  saveKey: async ({}, provide, info) => {
    await provide(`${environmentFor(info.project.name).storagePrefix}:save:v${SAVE_FORMAT_VERSION}`);
  },
  colony: [undefined, { option: true }],
  // Seed the context once so a reload always reads the game's own save.
  storageState: async ({ baseURL, colony, saveKey }, provide) => {
    await provide({
      cookies: [],
      origins: [{
        origin: new URL(baseURL!).origin,
        localStorage: [
          ...(colony ? [{ name: saveKey, value: snapshot(colony) }] : []),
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
    await expect(page.getByText('Debug Panel')).toHaveCount(info.project.name === 'development' ? 1 : 0);
    await provide(game);
  },
});

export { expect };
