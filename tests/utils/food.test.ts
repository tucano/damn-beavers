import { DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { expect, it } from 'vitest';
import { winterForecast } from '@/utils/food';

it('distinguishes actual and expanded housing and counts protected bushes', () => {
  expect(winterForecast(0, 2, { berryBushes: 6, protectedBushes: 0 }).balance).toBeCloseTo(-10);
  expect(winterForecast(0, 4, { berryBushes: 6, protectedBushes: 0 }).balance).toBeCloseTo(-1910);
  expect(winterForecast(0, 4, { berryBushes: 6, protectedBushes: 6 }).balance).toBeCloseTo(-20);
});

it('counts remaining ticks through the final winter harvest and rolls over at New Year', () => {
  const winter = WINTER_DAYS * TICKS_PER_DAY;
  expect(winterForecast(winter - TICKS_PER_DAY, 4, { berryBushes: 6, protectedBushes: 0 }).balance).toBeCloseTo(-19.1);
  expect(winterForecast(winter - 1, 4, { berryBushes: 6, protectedBushes: 0 }).balance).toBeCloseTo(-1.91);
  expect(winterForecast(winter, 4, { berryBushes: 6, protectedBushes: 0 })).toMatchObject({ current: false, days: WINTER_DAYS });
  expect(winterForecast(DAYS_IN_YEAR * TICKS_PER_DAY, 4, { berryBushes: 6, protectedBushes: 0 })).toMatchObject({ current: true, days: WINTER_DAYS });
  expect(winterForecast(winter, 4, { berryBushes: 6, protectedBushes: 0 }).balance).toBeCloseTo(-2855);
});
