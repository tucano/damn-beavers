import { expect, it } from 'vitest';
import * as game from '@/config/game';

it('keeps the existing numeric exports in sync with the default configuration', () => {
  const numericExports = Object.fromEntries(
    Object.entries(game).filter(([, value]) => typeof value === 'number'),
  );
  const { GAME_DAY_MS, SURVEY_DAYS, ...legacySettings } = game.DEFAULT_GAME_CONFIG;
  expect(numericExports).toEqual(legacySettings);
  expect(game.createGameConfig()).toEqual(game.DEFAULT_GAME_CONFIG);
  expect([GAME_DAY_MS, SURVEY_DAYS]).toEqual([1000, 10]);
  expect(game.DEFAULT_GAME_CONFIG).toMatchObject({
    DAYS_IN_YEAR: 400,
    OFFLINE_MAX_DAYS: 400,
    GAME_TICK_TIME: 100,
    SURVEY_WORK: 100,
  });
});

it('derives calendar, tick duration and survey work from overrides', () => {
  const config = game.createGameConfig({
    WINTER_DAYS: 125,
    SPRING_DAYS: 60,
    SUMMER_DAYS: 80,
    AUTUMN_DAYS: 90,
    TICKS_PER_DAY: 20,
    GAME_DAY_MS: 1500,
    SURVEY_DAYS: 12,
    WINTER_YIELD: 0.2,
  });
  expect(config).toMatchObject({
    DAYS_IN_YEAR: 355,
    OFFLINE_MAX_DAYS: 355,
    GAME_TICK_TIME: 75,
    SURVEY_WORK: 240,
    WINTER_YIELD: 0.2,
    BERRY_CONSUMPTION_PER_TICK: game.BERRY_CONSUMPTION_PER_TICK,
  });
});

it('keeps configurations isolated and accepts zero-valued overrides', () => {
  const overrides = { WINTER_YIELD: 0, AUTUMN_DAYS: undefined };
  const config = game.createGameConfig(overrides);
  overrides.WINTER_YIELD = 1;
  expect(config.WINTER_YIELD).toBe(0);
  expect(config.AUTUMN_DAYS).toBe(game.AUTUMN_DAYS);
  expect(game.createGameConfig().WINTER_YIELD).toBe(0.25);
  expect(Object.isFrozen(config)).toBe(true);
  expect(Object.isFrozen(game.DEFAULT_GAME_SETTINGS)).toBe(true);
});
