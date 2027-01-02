import type { PersistOptions } from 'zustand/middleware';
import { SAVE_FORMAT_VERSION } from '@/config/runtime';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useLogStore } from '@/store/logStore';
import { useProgressionStore } from '@/store/progressionStore';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { replaceSaveSnapshot, type SaveRecords } from './saveStorage';
import { isRecord, readSave, retireFoodStore } from './saveValidation';

const format = 'damn-beavers';

function isNonnegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

// These fields are normally checked by the store's merge function. For a
// transfer, reject bad values instead of silently falling back to defaults.
function validMergeFields(key: string, state: Record<string, unknown>) {
  switch (key) {
    case 'berry-storage': return isNonnegativeNumber(state.berries);
    case 'wood-storage': return isNonnegativeNumber(state.wood);
    case 'mud-storage': return isNonnegativeNumber(state.mud);
    case 'progression-storage':
      return ['berryBush', 'gnawWood', 'batchWood', 'lodge'].every(field => typeof state[field] === 'boolean');
    case 'time-storage':
      return isNonnegativeNumber(state.ticks) && Number.isSafeInteger(state.ticks)
        && typeof state.isPaused === 'boolean'
        && isNonnegativeNumber(state.timeMultiplier) && state.timeMultiplier > 0;
    default: return true;
  }
}

function saveEntry<State, Persisted>(store: {
  getState: () => State;
  setState: (state: State, replace: true) => unknown;
  persist: { getOptions: () => Partial<PersistOptions<State, Persisted>> };
}) {
  const { name: key, version = 0, partialize, merge } = store.persist.getOptions();
  if (!key) throw new Error('Missing store save key');
  return {
    key,
    capture() {
      const state = store.getState();
      return { version, state: partialize ? partialize(state) : state };
    },
    prepare(record: unknown) {
      if (!isRecord(record) || (record.version !== version && !(key === 'project-storage' && record.version === 0)) || !isRecord(record.state)
        || !validMergeFields(key, record.state)) throw new SaveImportError('invalid');
      let damaged = false;
      const saved = readSave(key, JSON.stringify(record), () => { damaged = true; });
      if (!saved || damaged) throw new SaveImportError('invalid');
      const state = key === 'time-storage'
        ? { ...saved.state, savedAt: Date.now(), offlineDays: 0 }
        : saved.state;
      const current = store.getState();
      const next = merge ? merge(state, current) : { ...current, ...state };
      return {
        raw: JSON.stringify({ version, state }),
        restore: () => store.setState(next, true),
      };
    },
  };
}

const entries = [
  saveEntry(useCapacityStore), saveEntry(useBerryStore), saveEntry(useWoodStore),
  saveEntry(useMudStore), saveEntry(useBerryBushStore), saveEntry(useLodgeStore),
  saveEntry(useBeaverStore), saveEntry(useProjectStore), saveEntry(useLogStore),
  saveEntry(useProgressionStore), saveEntry(useTimeStore),
];

export class SaveImportError extends Error {
  readonly reason: 'invalid' | 'version';

  constructor(reason: 'invalid' | 'version') {
    super(reason);
    this.reason = reason;
  }
}

export function exportGameSave(): string {
  const records = Object.fromEntries(entries.map(entry => [entry.key, entry.capture()]));
  return JSON.stringify({ format, version: SAVE_FORMAT_VERSION, records }, null, 2);
}

export function importGameSave(json: string): void {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new SaveImportError('invalid');
  }
  if (!isRecord(data) || data.format !== format || !isRecord(data.records)) {
    throw new SaveImportError('invalid');
  }
  if (data.version !== SAVE_FORMAT_VERSION) throw new SaveImportError('version');

  const imported = data.records;
  const retired = retireFoodStore(imported['project-storage'], imported['berry-storage'], () => {
    throw new SaveImportError('invalid');
  });
  if (retired) {
    imported['project-storage'] = retired.project;
    if (retired.berry) imported['berry-storage'] = retired.berry;
  }
  const records: SaveRecords = {};
  const restore = entries.map(entry => {
    const prepared = entry.prepare(imported[entry.key]);
    records[entry.key] = prepared.raw;
    return prepared.restore;
  });
  // Commit before updating the stores so a failed write preserves the colony.
  replaceSaveSnapshot(records);
  for (const apply of restore) apply();
}
