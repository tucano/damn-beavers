import { environments, MAX_LOG_ENTRIES, PROJECT_SAVE_VERSION, SAVE_DELAY_MS, SAVE_FORMAT_VERSION } from '@/config/runtime';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushSaves, recoveredSaves, SAVE_KEY, saveStorage, useSaveError } from '@/saves/saveStorage';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProjectStore } from '@/store/projectStore';
import { useLogStore } from '@/store/logStore';
import { useTimeStore } from '@/store/timeStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryStore } from '@/store/resourceStore';
import { SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';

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
  if (useSaveError.getState() === 'version') localStorage.removeItem(SAVE_KEY);
  useSaveError.setState(null);
  flushSaves();
  vi.useRealTimers();
});

function seed(records: Record<string, string>) {
  localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_FORMAT_VERSION, records }));
}

it('moves old Food Store deposits into the berry balance once, even above capacity', async () => {
  seed({
    'berry-storage': JSON.stringify({ version: 0, state: { berries: 950 } }),
    'project-storage': JSON.stringify({ version: 0, state: {
      workshop: true, survey: 100, irrigation: true, storage: true, stored: 200,
    } }),
  });
  await useBerryStore.persist.rehydrate();
  await useProjectStore.persist.rehydrate();
  expect(useBerryStore.getState().berries).toBe(1150);
  expect(useProjectStore.getState().irrigation).toBe(true);
  expect(useProjectStore.getState().survey).toBe(SURVEY_WORK);
  useBerryStore.getState().adjustBalance(-10);
  flushSaves();
  await useBerryStore.persist.rehydrate();
  expect(useBerryStore.getState().berries).toBe(1140);
  const project = JSON.parse(snapshot()['project-storage']).state;
  expect(project).not.toHaveProperty('storage');
  expect(project).not.toHaveProperty('stored');
});

it('starts fresh and preserves saves from earlier releases', () => {
  const previous = `${environments.development.storagePrefix}:save:v1`;
  const previousProduction = `${environments.production.storagePrefix}:save:v1`;
  const previousSnapshotKey = `${environments.development.storagePrefix}:save`;
  const record = JSON.stringify({ state: { berries: 7 }, version: 0 });
  const original = JSON.stringify({ 'berry-storage': record });
  const previousSnapshot = JSON.stringify({ version: 1, records: { 'berry-storage': record } });
  localStorage.setItem(previousSnapshotKey, previousSnapshot);
  localStorage.setItem(previous, original);
  localStorage.setItem(previousProduction, original);
  localStorage.setItem('berry-storage', record);
  const storage = saveStorage<{ berries: number }>();
  expect(storage.getItem('berry-storage')).toBeNull();
  storage.setItem('berry-storage', { state: { berries: 9 }, version: 0 });
  flushSaves();
  expect(localStorage.getItem(previous)).toBe(original);
  expect(localStorage.getItem(previousProduction)).toBe(original);
  expect(localStorage.getItem(previousSnapshotKey)).toBe(previousSnapshot);
  expect(localStorage.getItem('berry-storage')).toBe(record);
  expect(storage.getItem('berry-storage')).toMatchObject({ state: { berries: 9 } });
});

it.each([undefined, 0, SAVE_FORMAT_VERSION + 1, String(SAVE_FORMAT_VERSION)])(
  'rejects save format version %s and protects the stored bytes',
  async version => {
    const original = JSON.stringify({
      version, records: { 'berry-storage': JSON.stringify({ state: { berries: 888 } }) },
    });
    localStorage.setItem(SAVE_KEY, original);
    await useBerryStore.persist.rehydrate();
    expect(useSaveError.getState()).toBe('version');
    expect(useBerryStore.getState().berries).toBe(0);
    useBerryStore.getState().adjustBalance(1);
    flushSaves();
    expect(localStorage.getItem(SAVE_KEY)).toBe(original);
  },
);

it('checks the stored format again before writing pending changes', () => {
  const original = JSON.stringify({ version: SAVE_FORMAT_VERSION + 1, records: {} });
  useBerryStore.getState().adjustBalance(1);
  localStorage.setItem(SAVE_KEY, original);
  flushSaves();
  expect(useSaveError.getState()).toBe('version');
  expect(localStorage.getItem(SAVE_KEY)).toBe(original);
});

it('limits restored logs to the same size as live logs', () => {
  const logs = Array.from({ length: MAX_LOG_ENTRIES + 1 }, (_, i) =>
    ({ id: String(i), message: 'Hello', timestamp: i, type: 'info' }));
  seed({ 'log-storage': JSON.stringify({ state: { logs }, version: 0 }) });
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
  expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).version).toBe(SAVE_FORMAT_VERSION);
  expect(Object.keys(snapshot())).toEqual(['time-storage']);
  expect(JSON.parse(snapshot()['time-storage'])).toEqual({
    version: 0,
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

it('does not convert days-only clock data into ticks', async () => {
  seed({ 'time-storage': JSON.stringify({ version: 0, state: { days: 12, isPaused: true } }) });
  await useTimeStore.persist.rehydrate();
  expect(useTimeStore.getState()).toMatchObject({ days: 0, ticks: 0, isPaused: false });
});

it('round-trips housing, bush protection and worker records', async () => {
  const beavers = ['woodGnawer', 'mudDigger', 'surveyor', 'researcher', 'irrigator']
    .map((job, index) => ({ name: `Beaver ${index}`, job, age: 3, birthday: 1, health: 90 }));
  const records = {
    'beaver-storage': { beavers },
    'berry-bush-storage': { berryBushes: 6 },
    'lodge-storage': { lodges: 3 },
    'project-storage': { workshop: true, protectedBushes: 2 },
  };
  const savedRecords = Object.fromEntries(Object.entries(records)
    .map(([key, state]) => [key, JSON.stringify({ state, version: 0 })]));
  seed(savedRecords);
  await useBeaverStore.persist.rehydrate();
  await useBerryBushStore.persist.rehydrate();
  await useLodgeStore.persist.rehydrate();
  await useProjectStore.persist.rehydrate();
  expect(useBeaverStore.getState().beavers).toEqual(beavers);
  expect(useBerryBushStore.getState().berryBushes).toBe(6);
  expect(useLodgeStore.getState().lodges).toBe(3);
  expect(useProjectStore.getState().protectedBushes).toBe(2);
  expect(recoveredSaves).toEqual({});

  useBeaverStore.getState().setBeavers(useBeaverStore.getState().beavers);
  useBerryBushStore.setState({ berryBushes: 6 });
  useLodgeStore.setState({ lodges: 3 });
  useProjectStore.setState({ protectedBushes: 2 });
  flushSaves();
  const saved = snapshot();
  for (const [key, state] of Object.entries(records)) {
    expect(JSON.parse(saved[key])).toMatchObject({ state, version: key === 'project-storage' ? PROJECT_SAVE_VERSION : 0 });
  }
});

it('ignores malformed balances and invalid clock speeds on restore', async () => {
  seed({
    'berry-storage': JSON.stringify({ state: { berries: null } }),
    'time-storage': JSON.stringify({ state: { ticks: 25, days: 5, timeMultiplier: -1 } }),
  });
  await useBerryStore.persist.rehydrate();
  await useTimeStore.persist.rehydrate();
  expect(useBerryStore.getState().berries).toBe(0);
  expect(useTimeStore.getState()).toMatchObject({ ticks: 25, days: 2, timeMultiplier: 1 });
});

it.each(['{"state":{"beavers":null},"version":0}', '{"state":', 'null', '{"state":{"beavers":{}}}'])(
  'recovers from a damaged roster (%s) and keeps the original available', async raw => {
    seed({
      'beaver-storage': raw,
      'berry-storage': JSON.stringify({ state: { berries: 1000 } }),
    });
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
  seed({ 'beaver-storage': raw });
  await useBeaverStore.persist.rehydrate();
  expect(useBeaverStore.getState().beavers).toEqual([
    ash, { name: 'Fir', health: 75, age: 0, birthday: 0 },
  ]);
  useBeaverStore.getState().assignJob('woodGnawer', 1);
  expect(useBeaverStore.getState().beavers[1].job).toBe('woodGnawer');
  expect(useBeaverStore.getState().setBeavers).toBeTypeOf('function');
  expect(recoveredSaves['beaver-storage']).toBe(raw);
});

it('rejects invalid counts and log entries without discarding valid messages', async () => {
  const log = { id: 'ok', message: 'Hello', timestamp: 100, type: 'info' };
  seed({
    'log-storage': JSON.stringify({ state: {
      logs: [null, log, { ...log, message: {} }, { ...log, type: 'other' }], addLog: false,
    } }),
    'lodge-storage': JSON.stringify({ state: { lodges: -1 } }),
    'berry-bush-storage': JSON.stringify({ state: { berryBushes: 1.5 } }),
  });
  await useLogStore.persist.rehydrate();
  await useLodgeStore.persist.rehydrate();
  await useBerryBushStore.persist.rehydrate();
  expect(useLogStore.getState().logs).toEqual([log]);
  expect(useLogStore.getState().addLog).toBeTypeOf('function');
  expect(useLodgeStore.getState().lodges).toBe(0);
  expect(useBerryBushStore.getState().berryBushes).toBe(0);
  expect(Object.keys(recoveredSaves)).toHaveLength(3);
});

function snapshot(): Record<string, string> {
  return JSON.parse(localStorage.getItem(SAVE_KEY)!).records;
}

it.each([
  ['QuotaExceededError', 'quota'],
  ['SecurityError', 'denied'],
  ['UnknownError', 'write'],
])('preserves the previous colony on %s and retries the latest changes together', (name, status) => {
  useBerryStore.getState().adjustBalance(10);
  useBerryBushStore.getState().reset();
  flushSaves();
  const previous = localStorage.getItem(SAVE_KEY);
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Cannot write', name);
  });
  useBerryBushStore.getState().plantBerryBush();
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
  expect(JSON.parse(snapshot()['berry-bush-storage']).state.berryBushes).toBe(1);
  expect(window.dispatchEvent(new Event('beforeunload', { cancelable: true }))).toBe(true);
});

it('blocks all writes after a denied startup read, even when access returns', async () => {
  seed({ 'berry-storage': JSON.stringify({ state: { berries: 888 } }) });
  const original = localStorage.getItem(SAVE_KEY);
  const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  await useBerryStore.persist.rehydrate();
  read.mockRestore();
  expect(useSaveError.getState()).toBe('read');
  useTimeStore.getState().tick();
  useBerryStore.getState().adjustBalance(1);
  window.dispatchEvent(new Event('pagehide'));
  expect(localStorage.getItem(SAVE_KEY)).toBe(original);
});

it('retries failed deletions without exposing the previous record', () => {
  seed({ 'wood-storage': JSON.stringify({ state: { wood: 12 } }) });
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

it('keeps staging independent of production saves', async () => {
  vi.stubEnv('MODE', 'staging');
  vi.resetModules();
  try {
    const productionKey = `${environments.production.storagePrefix}:save:v${SAVE_FORMAT_VERSION}`;
    const production = JSON.stringify({
      version: SAVE_FORMAT_VERSION, records: { 'berry-storage': JSON.stringify({ state: { berries: 99 } }) },
    });
    localStorage.setItem(productionKey, production);
    const staging = await import('@/saves/saveStorage');
    expect(staging.SAVE_KEY).toBe(`damn-beavers-devel:save:v${SAVE_FORMAT_VERSION}`);
    const storage = staging.saveStorage<{ berries: number }>();
    expect(storage.getItem('berry-storage')).toBeNull();
    storage.setItem('berry-storage', { state: { berries: 42 }, version: 0 });
    staging.flushSaves();
    expect(storage.getItem('berry-storage')).toMatchObject({ state: { berries: 42 } });
    expect(localStorage.getItem(productionKey)).toBe(production);
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
