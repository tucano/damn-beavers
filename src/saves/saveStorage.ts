import { SAVE_DELAY_MS, SAVE_FORMAT_VERSION } from '@/config/runtime';
import { isStorybook, storagePrefix } from '@/config/environment';
import { create } from 'zustand';
import type { PersistStorage, StorageValue } from 'zustand/middleware';
import { isRecord, readSave, retireFoodStore } from './saveValidation';

export const SAVE_KEY = `${storagePrefix}:save:v${SAVE_FORMAT_VERSION}`;
export type SaveRecords = Record<string, string>;
type SaveError = 'read' | 'version' | 'quota' | 'denied' | 'write' | null;
class UnsupportedSaveVersion extends Error {}

export const useSaveError = create<SaveError>(() => null);
export const recoveredSaves: Record<string, string> = {};
const pending = new Map<string, StorageValue<unknown> | null>();
let timer: ReturnType<typeof setTimeout> | undefined;
let closed = false;

// Keep individual Zustand records intact, including malformed originals.
function readSnapshot(): SaveRecords {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw === null) return {};
  const data: unknown = JSON.parse(raw);
  if (!isRecord(data)) throw new Error('Invalid save snapshot');
  if (data.version !== SAVE_FORMAT_VERSION) throw new UnsupportedSaveVersion();
  if (!isRecord(data.records) || Object.values(data.records).some(value => typeof value !== 'string')) {
    throw new Error('Invalid save records');
  }
  const records = data.records as SaveRecords;
  const projectRaw = records['project-storage'];
  if (projectRaw === undefined) return records;
  const reportDamage = () => { recoveredSaves['project-storage'] = projectRaw; };
  try {
    const project: unknown = JSON.parse(projectRaw);
    // Most saves have no retired fields. Let individual stores handle damaged records.
    if (!isRecord(project) || !isRecord(project.state)
      || (!Object.hasOwn(project.state, 'stored') && !Object.hasOwn(project.state, 'storage'))) return records;
    const berry: unknown = JSON.parse(records['berry-storage'] ?? '{"version":0,"state":{"berries":0}}');
    const retired = retireFoodStore(project, berry, reportDamage);
    if (retired) {
      records['project-storage'] = JSON.stringify(retired.project);
      if (retired.berry) records['berry-storage'] = JSON.stringify(retired.berry);
    }
  } catch {
    reportDamage();
  }
  return records;
}

function writeSnapshot(records: SaveRecords) {
  localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_FORMAT_VERSION, records }));
}

export function replaceSaveSnapshot(records: SaveRecords) {
  if (closed) throw new Error('Save session is closed');
  if (!isStorybook) writeSnapshot(records);
  clearTimeout(timer);
  timer = undefined;
  pending.clear();
  useSaveError.setState(null);
}

export function flushSaves() {
  clearTimeout(timer);
  timer = undefined;
  // Never write defaults on top of a colony we could not fully read.
  const error = useSaveError.getState();
  if (!pending.size || error === 'read' || error === 'version') return;
  try {
    const snapshot = readSnapshot();
    for (const [key, value] of pending) {
      if (value === null) delete snapshot[key];
      else snapshot[key] = JSON.stringify(value);
    }
    // A failed setItem leaves the entire previous snapshot in place.
    writeSnapshot(snapshot);
    pending.clear();
    useSaveError.setState(null);
  } catch (error) {
    if (error instanceof UnsupportedSaveVersion) {
      useSaveError.setState('version');
      return;
    }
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
      } catch (error) {
        useSaveError.setState(error instanceof UnsupportedSaveVersion ? 'version' : 'read');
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
