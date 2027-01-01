import { expect, it } from 'vitest';
import * as game from '@/config/game';

it('keeps the existing numeric exports in sync with the default configuration', () => {
  const numericExports = Object.fromEntries(
    Object.entries(game).filter(([, value]) => typeof value === 'number'),
  );
  const { GAME_DAY_MS, SURVEY_DAYS } = game.DEFAULT_GAME_CONFIG;
  expect(game.DEFAULT_GAME_CONFIG).toMatchObject(numericExports);
  expect(game.createGameConfig()).toEqual(game.DEFAULT_GAME_CONFIG);
  expect([GAME_DAY_MS, SURVEY_DAYS]).toEqual([1000, 10]);
  expect(game.DEFAULT_GAME_CONFIG).toMatchObject({
    DAYS_IN_YEAR: 400,
    OFFLINE_MAX_DAYS: 400,
    GAME_TICK_TIME: 100,
    SURVEY_WORK: 100,
    BERRY_CONSUMPTION_PER_TICK: 0.85,
    BERRY_FIELD_PRODUCTION_PER_TICK: 0.63,
    WOOD_GNAWER_PRODUCTION_PER_TICK: 0.018,
    MUD_PER_TICK: 0.125,
    SCIENCE_PER_TICK: 0.125,
    IRRIGATION_PER_FIELD: 0.315,
    STARVATION_DAMAGE_PER_TICK: 0.5,
    HEALTH_RECOVERY_PER_TICK: 0.05,
    BEAVER_ARRIVAL_CHANCE_PER_TICK: 0.0175,
    BEAVER_ARRIVAL_RATE: 0.01,
    BEAVER_GROWTH_RATIO: 0.75,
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
    BERRY_CONSUMPTION_PER_TICK: 0.425,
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

it.each([1, 7, 10, 20, 100])('preserves daily rates and arrival probability at %i ticks per day', ticks => {
  const config = game.createGameConfig({ TICKS_PER_DAY: ticks });
  expect(config.BERRY_CONSUMPTION_PER_TICK * ticks).toBeCloseTo(8.5, 12);
  expect(config.BERRY_FIELD_PRODUCTION_PER_TICK * ticks).toBeCloseTo(6.3, 12);
  expect(config.WOOD_GNAWER_PRODUCTION_PER_TICK * ticks).toBeCloseTo(0.18, 12);
  expect(config.MUD_PER_TICK * ticks).toBeCloseTo(1.25, 12);
  expect(config.SCIENCE_PER_TICK * ticks).toBeCloseTo(1.25, 12);
  expect(config.IRRIGATION_PER_FIELD * ticks).toBeCloseTo(3.15, 12);
  expect(config.STARVATION_DAMAGE_PER_TICK * ticks).toBeCloseTo(5, 12);
  expect(config.HEALTH_RECOVERY_PER_TICK * ticks).toBeCloseTo(0.5, 12);
  expect(1 - (1 - config.BEAVER_ARRIVAL_CHANCE_PER_TICK) ** ticks).toBeCloseTo(1 - 0.9825 ** 10, 12);
});

it.each([0, 0.3, 1])('accepts a daily arrival probability of %s', probability => {
  const config = game.createGameConfig({ TICKS_PER_DAY: 4, BEAVER_ARRIVAL_CHANCE_PER_DAY: probability });
  expect(1 - (1 - config.BEAVER_ARRIVAL_CHANCE_PER_TICK) ** 4).toBeCloseTo(probability, 12);
});

it('rejects invalid tick counts and daily probabilities', () => {
  expect(() => game.createGameConfig({ TICKS_PER_DAY: 0 })).toThrow(RangeError);
  expect(() => game.createGameConfig({ BEAVER_ARRIVAL_CHANCE_PER_DAY: 1.1 })).toThrow(RangeError);
});
