import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SURVEY_WORK, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { PROJECT_SAVE_VERSION, SAVE_FORMAT_VERSION } from '@/config/runtime';
import { flushSaves, SAVE_KEY } from '@/saves/saveStorage';
import { exportGameSave, importGameSave, SaveImportError } from '@/saves/saveTransfer';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useLogStore } from '@/store/logStore';
import { useProgressionStore } from '@/store/progressionStore';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';

const stores = [
  useBeaverStore, useBerryBushStore, useLodgeStore, useLogStore, useProgressionStore,
  useProjectStore, useBerryStore, useCapacityStore, useMudStore, useWoodStore, useTimeStore,
];

beforeEach(() => {
  vi.useFakeTimers();
  for (const store of stores) store.getState().reset();
  flushSaves();
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  flushSaves();
  vi.useRealTimers();
});

it('round-trips the live colony through a versioned file and persists the imported state immediately', async () => {
  useBeaverStore.getState().setBeavers([{ name: 'Ash', health: 88, age: 5, birthday: 3, job: 'woodGnawer' }]);
  useBerryBushStore.setState({ berryBushes: 3 });
  useLodgeStore.setState({ lodges: 1, construction: { lodge: 17 } });
  useLogStore.getState().addLog('First lodge', 'success');
  useProgressionStore.setState({ berryBush: true, gnawWood: true, batchWood: true, lodge: true });
  useProjectStore.setState({
    workshop: true, survey: SURVEY_WORK, irrigation: true, irrigatedBushes: 2, protectedBushes: 1, sawmill: 1, science: 12,
  });
  useBerryStore.setState({ berries: 43.5 });
  useCapacityStore.setState({ buildings: { berries: 2, wood: 1, mud: 1, science: 1 } });
  useMudStore.setState({ mud: 8 });
  useWoodStore.setState({ wood: 19 });
  useTimeStore.setState({ ticks: WINTER_DAYS * TICKS_PER_DAY, days: WINTER_DAYS, isPaused: false, timeMultiplier: 100 });
  const json = exportGameSave();
  const exported = JSON.parse(json);
  expect(exported).toMatchObject({ format: 'damn-beavers', version: SAVE_FORMAT_VERSION });
  expect(localStorage.getItem(SAVE_KEY)).toBeNull();

  for (const store of stores) store.getState().reset();
  vi.setSystemTime(Date.now() + 86_400_000);
  importGameSave(json);
  const persisted = JSON.parse(localStorage.getItem(SAVE_KEY)!);
  expect(JSON.parse(persisted.records['berry-storage']).state.berries).toBe(43.5);
  expect(JSON.parse(persisted.records['time-storage']).state.savedAt).toBe(Date.now());
  expect(useTimeStore.getState().offlineDays).toBe(0);
  expect(useLodgeStore.getState().construction).toEqual({ lodge: 17 });

  await Promise.all(stores.map(store => store.persist.rehydrate()));
  const restored = JSON.parse(exportGameSave());
  exported.records['time-storage'].state.savedAt = Date.now();
  expect(restored).toEqual(exported);
  expect(typeof useBerryStore.getState().adjustBalance).toBe('function');
});

it.each([
  ['malformed JSON', () => '{'],
  ['another format', (save: string) => JSON.stringify({ ...JSON.parse(save), format: 'other' })],
  ['a missing store', (save: string) => {
    const data = JSON.parse(save);
    delete data.records['log-storage'];
    return JSON.stringify(data);
  }],
  ['an invalid resource', (save: string) => {
    const data = JSON.parse(save);
    data.records['berry-storage'].state.berries = -1;
    return JSON.stringify(data);
  }],
  ['an invalid beaver', (save: string) => {
    const data = JSON.parse(save);
    data.records['beaver-storage'].state.beavers = [{ name: 'Ash', health: -1 }];
    return JSON.stringify(data);
  }],
] as const)('rejects %s without applying any part of the import', (_, damage) => {
  useBerryStore.setState({ berries: 14 });
  flushSaves();
  const previous = localStorage.getItem(SAVE_KEY);
  const invalid = damage(exportGameSave());
  useBerryStore.setState({ berries: 20 });
  expect(() => importGameSave(invalid)).toThrow(SaveImportError);
  expect(useBerryStore.getState().berries).toBe(20);
  expect(localStorage.getItem(SAVE_KEY)).toBe(previous);
});

it('reports a future format version explicitly', () => {
  const save = JSON.parse(exportGameSave());
  save.version = SAVE_FORMAT_VERSION + 1;
  expect(() => importGameSave(JSON.stringify(save))).toThrow(expect.objectContaining({ reason: 'version' }));
});

it('returns Food Store deposits to the berry balance when importing an older export', () => {
  const save = JSON.parse(exportGameSave());
  save.records['berry-storage'].state.berries = 950;
  save.records['project-storage'].version = 0;
  Object.assign(save.records['project-storage'].state, {
    workshop: true, survey: 100, storage: true, stored: 200,
  });
  importGameSave(JSON.stringify(save));
  expect(useBerryStore.getState().berries).toBe(1150);
  const records = JSON.parse(exportGameSave()).records;
  expect(records['project-storage']).toMatchObject({ version: PROJECT_SAVE_VERSION, state: { survey: SURVEY_WORK } });
  expect(records['project-storage'].state).not.toHaveProperty('storage');
  expect(records['project-storage'].state).not.toHaveProperty('stored');
});

it('round-trips an unsuccessful survey as a funded retry', async () => {
  useProjectStore.setState({ workshop: true, survey: 0, surveyFailed: true });
  const save = exportGameSave();
  useProjectStore.getState().reset();
  importGameSave(save);
  await useProjectStore.persist.rehydrate();
  expect(useProjectStore.getState()).toMatchObject({ workshop: true, survey: 0, surveyFailed: true });
});

it('preserves the current colony and its pending changes if writing the import fails', () => {
  const incoming = exportGameSave();
  useBerryStore.setState({ berries: 11 });
  flushSaves();
  const previous = localStorage.getItem(SAVE_KEY);
  useBerryStore.setState({ berries: 20 });
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('Storage full', 'QuotaExceededError');
  });
  expect(() => importGameSave(incoming)).toThrow('Storage full');
  expect(useBerryStore.getState().berries).toBe(20);
  expect(localStorage.getItem(SAVE_KEY)).toBe(previous);
  write.mockRestore();
  flushSaves();
  const persisted = JSON.parse(localStorage.getItem(SAVE_KEY)!);
  expect(JSON.parse(persisted.records['berry-storage']).state.berries).toBe(20);
});
