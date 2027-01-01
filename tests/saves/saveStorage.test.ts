import { environments, MAX_LOG_ENTRIES, SAVE_DELAY_MS } from '@/config/runtime';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSaves, recoveredSaves, SAVE_KEY, saveStorage, useSaveError } from '@/saves/saveStorage';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProjectStore } from '@/store/projectStore';
import { useLogStore } from '@/store/logStore';
import { useTimeStore } from '@/store/timeStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryStore } from '@/store/resourceStore';
import { TICKS_PER_DAY } from '@/config/game';

beforeEach(() => {
  vi.useFakeTimers();
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBerryStore.getState().reset();
  useProjectStore.getState().reset();
  flushSaves();
  localStorage.clear();
  for (const key of Object.keys(recoveredSaves)) delete recoveredSaves[key];
});

afterEach(() => {
  vi.restoreAllMocks();
  useSaveError.setState(null);
  flushSaves();
  vi.useRealTimers();
});

it('copies the previous local colony on save and leaves the original intact', () => {
  const previous = `${environments.production.storagePrefix}:save:v1`;
  const original = JSON.stringify({ 'berry-storage': JSON.stringify({ state: { berries: 7 }, version: 0 }) });
  localStorage.setItem(previous, original);
  const storage = saveStorage<{ berries: number }>();
  expect(storage.getItem('berry-storage')).toMatchObject({ state: { berries: 7 } });
  storage.setItem('berry-storage', { state: { berries: 9 }, version: 0 });
  flushSaves();
  expect(localStorage.getItem(previous)).toBe(original);
  expect(storage.getItem('berry-storage')).toMatchObject({ state: { berries: 9 } });
});

it('limits restored logs to the same size as live logs', () => {
  const logs = Array.from({ length: MAX_LOG_ENTRIES + 1 }, (_, i) =>
    ({ id: String(i), message: 'Hello', timestamp: i, type: 'info' }));
  localStorage.setItem('log-storage', JSON.stringify({ state: { logs }, version: 0 }));
  expect(saveStorage().getItem('log-storage')).toMatchObject({ state: { logs: logs.slice(0, MAX_LOG_ENTRIES) } });
});

it('saves only the clock once for ten idle ticks', () => {
  useTimeStore.setState({ offlineDays: 5 });
  const savedAt = Date.now();
  const write = vi.spyOn(Storage.prototype, 'setItem');
  for (let i = 0; i < 10; i++) useTimeStore.getState().tick();
  expect(write).not.toHaveBeenCalled();
  vi.advanceTimersByTime(SAVE_DELAY_MS);
  expect(write).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledWith(SAVE_KEY, expect.any(String));
  expect(Object.keys(snapshot())).toEqual(['time-storage']);
  expect(JSON.parse(snapshot()['time-storage'])).toEqual({
    version: 1,
    state: { ticks: 10, days: Math.floor(10 / TICKS_PER_DAY), isPaused: false, timeMultiplier: 1, offlineDays: 0, savedAt },
  });
});

it('flushes the latest balances and pause state on pagehide and restores without replay', async () => {
  useBeaverStore.getState().addBeavers(1);
  useBeaverStore.getState().assignJob('woodGnawer', 1);
  useBerryStore.getState().adjustBalance(100);
  useTimeStore.getState().advanceDays(2);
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
  expect(JSON.parse(snapshot()['time-storage'])).toMatchObject({ version: 1 });
});

it('round-trips legacy housing, field protection and worker records', async () => {
  const beavers = ['woodGnawer', 'mudDigger', 'surveyor', 'researcher', 'irrigator']
    .map((job, index) => ({ name: `Beaver ${index}`, job, age: 3, birthday: 1, health: 90 }));
  const records = {
    'beaver-storage': { beavers },
    'berry-field-storage': { berryFields: 6 },
    'lodge-storage': { lodges: 3 },
    'project-storage': { workshop: true, protectedFields: 2 },
  };
  const previous = Object.fromEntries(Object.entries(records)
    .map(([key, state]) => [key, JSON.stringify({ state, version: 0 })]));
  localStorage.setItem(`${environments.production.storagePrefix}:save:v1`, JSON.stringify(previous));
  await useBeaverStore.persist.rehydrate();
  await useBerryFieldStore.persist.rehydrate();
  await useLodgeStore.persist.rehydrate();
  await useProjectStore.persist.rehydrate();
  expect(useBeaverStore.getState().beavers).toEqual(beavers);
  expect(useBerryFieldStore.getState().berryFields).toBe(6);
  expect(useLodgeStore.getState().lodges).toBe(3);
  expect(useProjectStore.getState().protectedFields).toBe(2);
  expect(recoveredSaves).toEqual({});

  useBeaverStore.getState().setBeavers(useBeaverStore.getState().beavers);
  useBerryFieldStore.setState({ berryFields: 6 });
  useLodgeStore.setState({ lodges: 3 });
  useProjectStore.setState({ protectedFields: 2 });
  flushSaves();
  const saved = snapshot();
  for (const [key, state] of Object.entries(records)) {
    expect(JSON.parse(saved[key])).toMatchObject({ state, version: 0 });
  }
});

it('ignores malformed balances and invalid clock speeds on restore', async () => {
  localStorage.setItem('berry-storage', JSON.stringify({ state: { berries: null } }));
  localStorage.setItem('time-storage', JSON.stringify({ state: { ticks: 25, days: 5, timeMultiplier: -1 } }));
  await useBerryStore.persist.rehydrate();
  await useTimeStore.persist.rehydrate();
  expect(useBerryStore.getState().berries).toBe(0);
  expect(useTimeStore.getState()).toMatchObject({ ticks: 25, days: 2, timeMultiplier: 1 });
});

it.each(['{"state":{"beavers":null},"version":0}', '{"state":', 'null', '{"state":{"beavers":{}}}'])(
  'recovers from a damaged roster (%s) and keeps the original available', async raw => {
    localStorage.setItem('beaver-storage', raw);
    localStorage.setItem('berry-storage', JSON.stringify({ state: { berries: 1000 } }));
    await useBeaverStore.persist.rehydrate();
    await useBerryStore.persist.rehydrate();
    expect(useBeaverStore.persist.hasHydrated()).toBe(true);
    expect(useBeaverStore.getState().beavers).toEqual([]);
    expect(useBerryStore.getState().berries).toBe(1000);
    useBeaverStore.getState().addBeavers(1);
    flushSaves();
    expect(recoveredSaves['beaver-storage']).toBe(raw);
    expect(useBeaverStore.getState().beavers).toHaveLength(1);
  },
);

it('keeps healthy entries, repairs invalid jobs and dates and protects store methods', async () => {
  const ash = { name: 'Ash', health: 99.5, age: 12, birthday: 3, job: 'woodGnawer' };
  const raw = JSON.stringify({ state: {
    beavers: [null, ash, { ...ash, health: 0 }, { ...ash, name: {} },
      { name: 'Fir', health: 75, age: -1, job: 'missing' }],
    assignJob: null, setBeavers: false,
  } });
  localStorage.setItem('beaver-storage', raw);
  await useBeaverStore.persist.rehydrate();
  expect(useBeaverStore.getState().beavers).toEqual([ash, { name: 'Fir', health: 75, age: 0, birthday: 0 }]);
  useBeaverStore.getState().assignJob('woodGnawer', 1);
  expect(useBeaverStore.getState().beavers[1].job).toBe('woodGnawer');
  expect(useBeaverStore.getState().setBeavers).toBeTypeOf('function');
  expect(recoveredSaves['beaver-storage']).toBe(raw);
});

it('rejects invalid counts and log entries without discarding valid messages', async () => {
  const log = { id: 'ok', message: 'Hello', timestamp: 100, type: 'info' };
  localStorage.setItem('log-storage', JSON.stringify({ state: {
    logs: [null, log, { ...log, message: {} }, { ...log, type: 'other' }], addLog: false,
  } }));
  localStorage.setItem('lodge-storage', JSON.stringify({ state: { lodges: -1 } }));
  localStorage.setItem('berry-field-storage', JSON.stringify({ state: { berryFields: 1.5 } }));
  await useLogStore.persist.rehydrate();
  await useLodgeStore.persist.rehydrate();
  await useBerryFieldStore.persist.rehydrate();
  expect(useLogStore.getState().logs).toEqual([log]);
  expect(useLogStore.getState().addLog).toBeTypeOf('function');
  expect(useLodgeStore.getState().lodges).toBe(0);
  expect(useBerryFieldStore.getState().berryFields).toBe(0);
  expect(Object.keys(recoveredSaves)).toHaveLength(3);
});

function snapshot(): Record<string, string> {
  return JSON.parse(localStorage.getItem(SAVE_KEY)!);
}

it.each([
  ['QuotaExceededError', 'quota'],
  ['SecurityError', 'denied'],
  ['UnknownError', 'write'],
])('preserves the previous colony on %s and retries the latest changes together', (name, status) => {
  useBerryStore.getState().adjustBalance(10);
  useBerryFieldStore.getState().reset();
  flushSaves();
  const previous = localStorage.getItem(SAVE_KEY);
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Cannot write', name);
  });
  useBerryFieldStore.getState().buildBerryField();
  vi.advanceTimersByTime(SAVE_DELAY_MS);
  expect(write).toHaveBeenCalledTimes(1);
  expect(localStorage.getItem(SAVE_KEY)).toBe(previous);
  expect(useSaveError.getState()).toBe(status);
  useBerryStore.getState().adjustBalance(3);
  const leave = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(leave);
  expect(leave.defaultPrevented).toBe(true);
  write.mockRestore();
  flushSaves();
  expect(useSaveError.getState()).toBeNull();
  expect(JSON.parse(snapshot()['berry-storage']).state.berries).toBe(3);
  expect(JSON.parse(snapshot()['berry-field-storage']).state.berryFields).toBe(1);
  expect(window.dispatchEvent(new Event('beforeunload', { cancelable: true }))).toBe(true);
});

it('blocks all writes after a denied startup read, even when access returns', async () => {
  localStorage.setItem('berry-storage', JSON.stringify({ state: { berries: 888 } }));
  const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  await useBerryStore.persist.rehydrate();
  read.mockRestore();
  expect(useSaveError.getState()).toBe('read');
  useTimeStore.getState().tick();
  useBerryStore.getState().adjustBalance(1);
  window.dispatchEvent(new Event('pagehide'));
  expect(localStorage.getItem(SAVE_KEY)).toBeNull();
  expect(JSON.parse(localStorage.getItem('berry-storage')!).state.berries).toBe(888);
});

it('keeps untouched legacy records when migration runs out of space and retries', () => {
  const roster = JSON.stringify({ state: { beavers: [] }, version: 0 });
  localStorage.setItem('beaver-storage', roster);
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });
  useTimeStore.getState().setPaused(true);
  flushSaves();
  expect(localStorage.getItem(SAVE_KEY)).toBeNull();
  expect(localStorage.getItem('beaver-storage')).toBe(roster);
  write.mockRestore();
  window.dispatchEvent(new Event('pagehide'));
  expect(snapshot()['beaver-storage']).toBe(roster);
  expect(JSON.parse(snapshot()['time-storage']).state.isPaused).toBe(true);
  expect(useSaveError.getState()).toBeNull();
});

it('retries failed deletions without exposing the previous legacy value', () => {
  localStorage.setItem('wood-storage', JSON.stringify({ state: { wood: 12 } }));
  const storage = saveStorage();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('Denied', 'SecurityError');
  });
  storage.removeItem('wood-storage');
  expect(useSaveError.getState()).toBe('denied');
  expect(storage.getItem('wood-storage')).toBeNull();
  flushSaves();
  expect(storage.getItem('wood-storage')).toBeNull();
  expect(useSaveError.getState()).toBeNull();
});

it('keeps staging independent of current and legacy production saves', async () => {
  vi.stubEnv('MODE', 'staging');
  vi.resetModules();
  try {
    const production = JSON.stringify({ 'berry-storage': JSON.stringify({ state: { berries: 99 } }) });
    localStorage.setItem(SAVE_KEY, production);
    localStorage.setItem('berry-storage', JSON.stringify({ state: { berries: 88 } }));
    const staging = await import('@/saves/saveStorage');
    expect(staging.SAVE_KEY).toBe('damn-beavers-devel:save:v1');
    const storage = staging.saveStorage<{ berries: number }>();
    expect(storage.getItem('berry-storage')).toBeNull();
    storage.setItem('berry-storage', { state: { berries: 42 }, version: 0 });
    staging.flushSaves();
    expect(storage.getItem('berry-storage')).toMatchObject({ state: { berries: 42 } });
    expect(localStorage.getItem(SAVE_KEY)).toBe(production);
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
