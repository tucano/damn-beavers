import { expect, it } from 'vitest';
import { winterForecast } from '@/utils/winter';

it('distinguishes actual and expanded housing and counts protected fields', () => {
  expect(winterForecast(0, 2, 6, 0).balance).toBeCloseTo(190);
  expect(winterForecast(0, 4, 6, 0).balance).toBeCloseTo(-1510);
  expect(winterForecast(0, 4, 6, 5).balance).toBeCloseTo(65);
});

it('counts remaining ticks through the final winter harvest and rolls over at New Year', () => {
  expect(winterForecast(990, 4, 6, 0).balance).toBeCloseTo(-15.1);
  expect(winterForecast(999, 4, 6, 0).balance).toBeCloseTo(-1.51);
  expect(winterForecast(1000, 4, 6, 0)).toMatchObject({ current: false, days: 100 });
  expect(winterForecast(4000, 4, 6, 0)).toMatchObject({ current: true, days: 100 });
});
