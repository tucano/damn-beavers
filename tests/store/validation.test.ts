import { expect, it } from 'vitest';
import { useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';

it.each([Infinity, -Infinity, NaN])('ignores non-finite updates (%s)', amount => {
  useBerryStore.setState({ berries: 10 });
  useWoodStore.setState({ wood: 10 });
  useMudStore.setState({ mud: 10 });
  useBerryStore.getState().adjustBalance(amount);
  useWoodStore.getState().adjustBalance(amount);
  useMudStore.getState().adjustBalance(amount);
  useTimeStore.getState().advanceDays(amount);
  useTimeStore.getState().setTimeMultiplier(amount);
  expect(useBerryStore.getState().berries).toBe(10);
  expect(useWoodStore.getState().wood).toBe(10);
  expect(useMudStore.getState().mud).toBe(10);
  expect(useTimeStore.getState()).toMatchObject({ ticks: 0, days: 0, timeMultiplier: 1 });
});

it('clamps a mud withdrawal at zero', () => {
  useMudStore.setState({ mud: 5 });
  useMudStore.getState().adjustBalance(-10);
  expect(useMudStore.getState().mud).toBe(0);
});

it('rejects fractional days and unsafe tick counts', () => {
  useTimeStore.getState().advanceDays(0.25);
  useTimeStore.getState().advanceDays(Number.MAX_SAFE_INTEGER);
  expect(useTimeStore.getState().ticks).toBe(0);
});
