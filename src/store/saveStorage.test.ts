import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSaves } from './saveStorage';
import { useTimeStore } from './useTimeStore';
import { useBeaverStore } from './useBeaverStore';
import { useBerryStore } from './useBerryStore';
import { TICKS_PER_DAY } from '@/config/game';

beforeEach(() => {
  vi.useFakeTimers();
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBerryStore.getState().reset();
  flushSaves();
  localStorage.clear();
});

afterEach(() => {
  flushSaves();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('saves only the clock once for ten idle ticks', () => {
  const write = vi.spyOn(Storage.prototype, 'setItem');
  for (let i = 0; i < 10; i++) useTimeStore.getState().tick();
  expect(write).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1000);
  expect(write).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledWith('time-storage', expect.any(String));
});

it('flushes the latest balances and pause state on pagehide and restores without replay', async () => {
  useBeaverStore.getState().addBeavers(1);
  useBeaverStore.getState().assignJob('woodGnawer', 1);
  useBerryStore.getState().increaseBerries(100);
  useTimeStore.getState().increaseDays(2);
  useTimeStore.getState().setPaused(true);
  window.dispatchEvent(new Event('pagehide'));
  const balance = useBerryStore.getState().berries;
  const snapshot = Object.entries(localStorage);
  expect(snapshot.length).toBeGreaterThan(0);
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBerryStore.getState().reset();
  flushSaves();
  for (const [key, value] of snapshot) localStorage.setItem(key, value);
  await useBerryStore.persist.rehydrate();
  await useBeaverStore.persist.rehydrate();
  await useTimeStore.persist.rehydrate();
  expect(useTimeStore.getState()).toMatchObject({ days: 2, isPaused: true });
  expect(useBeaverStore.getState().beavers[0]).toMatchObject({ age: 2, job: 'woodGnawer' });
  expect(useBerryStore.getState().berries).toBe(balance);
});

it('migrates a days-only clock and preserves existing ages', async () => {
  localStorage.setItem('time-storage', JSON.stringify({ version: 0, state: { days: 12, isPaused: true } }));
  const beaver = { name: 'Fir', age: 7, birthday: 5, health: 90 };
  localStorage.setItem('beaver-storage', JSON.stringify({ version: 0, state: { beavers: [beaver] } }));
  await useBeaverStore.persist.rehydrate();
  await useTimeStore.persist.rehydrate();
  expect(useTimeStore.getState()).toMatchObject({ days: 12, ticks: 12 * TICKS_PER_DAY, isPaused: true });
  expect(useBeaverStore.getState().beavers).toEqual([beaver]);
  flushSaves();
  expect(JSON.parse(localStorage.getItem('time-storage')!)).toMatchObject({ version: 1 });
});

it('ignores malformed balances and invalid clock speeds on restore', async () => {
  localStorage.setItem('berry-storage', JSON.stringify({ state: { berries: null } }));
  localStorage.setItem('time-storage', JSON.stringify({ state: { ticks: 25, days: 5, timeMultiplier: -1 } }));
  await useBerryStore.persist.rehydrate();
  await useTimeStore.persist.rehydrate();
  expect(useBerryStore.getState().berries).toBe(0);
  expect(useTimeStore.getState()).toMatchObject({ ticks: 25, days: 2, timeMultiplier: 1 });
});
