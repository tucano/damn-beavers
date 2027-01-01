import { SAVE_DELAY_MS } from '@/config/runtime';
import { isStorybook, previousSaveKey, readLegacyRecords, storagePrefix } from '@/config/environment';
import { create } from 'zustand';
import type { PersistStorage, StorageValue } from 'zustand/middleware';
import { readSave } from './saveValidation';

export const SAVE_KEY = `${storagePrefix}:save:v1`;
const legacyKeys = [
  'time-storage', 'berry-storage', 'berry-field-storage', 'wood-storage',
  'mud-storage', 'lodge-storage', 'beaver-storage', 'log-storage',
];
type Snapshot = Record<string, string>;
type SaveError = 'read' | 'quota' | 'denied' | 'write' | null;
export const useSaveError = create<SaveError>(() => null);
export const recoveredSaves: Record<string, string> = {};
const pending = new Map<string, StorageValue<unknown> | null>();
let timer: ReturnType<typeof setTimeout> | undefined;
let closed = false;

// Keep individual Zustand records intact, including malformed originals. Only
// consult the old keys before the first successful single-key commit.
function readSnapshot(): Snapshot {
  const raw = localStorage.getItem(SAVE_KEY) ?? (previousSaveKey && localStorage.getItem(previousSaveKey));
  if (raw !== null) {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)
      || Object.values(data).some(value => typeof value !== 'string')) {
      throw new Error('Invalid save snapshot');
    }
    return data;
  }
  const snapshot: Snapshot = {};
  if (!readLegacyRecords) return snapshot;
  for (const key of legacyKeys) {
    const record = localStorage.getItem(key);
    if (record !== null) snapshot[key] = record;
  }
  return snapshot;
}

export function flushSaves() {
  clearTimeout(timer);
  timer = undefined;
  // Never write defaults on top of a colony we could not fully read.
  if (!pending.size || useSaveError.getState() === 'read') return;
  try {
    const snapshot = readSnapshot();
    for (const [key, value] of pending) {
      if (value === null) delete snapshot[key];
      else snapshot[key] = JSON.stringify(value);
    }
    // A failed setItem leaves the entire previous snapshot in place.
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    pending.clear();
    useSaveError.setState(null);
  } catch (error) {
    const name = error && typeof error === 'object' && 'name' in error ? error.name : '';
    useSaveError.setState(name === 'QuotaExceededError' ? 'quota'
      : name === 'SecurityError' ? 'denied' : 'write');
  }
}

export function closeSaves() {
  closed = true;
  flushSaves();
}

function flushIfHidden() {
  if (document.hidden) flushSaves();
}

function guardUnsavedChanges(event: BeforeUnloadEvent) {
  flushSaves();
  if (pending.size && useSaveError.getState() !== 'read') {
    event.preventDefault();
    event.returnValue = true;
  }
}

window.addEventListener('beforeunload', guardUnsavedChanges);
window.addEventListener('pagehide', flushSaves);
document.addEventListener('visibilitychange', flushIfHidden);
if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('beforeunload', guardUnsavedChanges);
  window.removeEventListener('pagehide', flushSaves);
  document.removeEventListener('visibilitychange', flushIfHidden);
  flushSaves();
});

export function saveStorage<T>(): PersistStorage<T> {
  if (isStorybook) {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }
  return {
    getItem(key) {
      if (pending.has(key)) return pending.get(key) as StorageValue<T> | null;
      let raw: string | undefined;
      try {
        raw = readSnapshot()[key];
      } catch {
        useSaveError.setState('read');
        return null;
      }
      if (raw === undefined) return null;
      return readSave(key, raw, () => {
        recoveredSaves[key] = raw;
      }) as StorageValue<T> | null;
    },
    setItem(key, value) {
      if (closed) return;
      pending.set(key, value);
      timer ??= setTimeout(flushSaves, SAVE_DELAY_MS);
    },
    removeItem(key) {
      if (closed) return;
      pending.set(key, null);
      flushSaves();
    },
  };
}
