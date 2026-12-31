import type { PersistStorage, StorageValue } from 'zustand/middleware';

// Keep the existing Zustand keys and JSON format. Defer serialization as well as I/O.
const pending = new Map<string, StorageValue<unknown>>();
let timer: ReturnType<typeof setTimeout> | undefined;

export function flushSaves() {
  clearTimeout(timer);
  timer = undefined;
  for (const [key, value] of pending) {
    localStorage.setItem(key, JSON.stringify(value));
    pending.delete(key);
  }
}

window.addEventListener('pagehide', flushSaves);
function flushIfHidden() {
  if (document.hidden) flushSaves();
}
document.addEventListener('visibilitychange', flushIfHidden);
if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('pagehide', flushSaves);
  document.removeEventListener('visibilitychange', flushIfHidden);
  flushSaves();
});

export function saveStorage<T>(): PersistStorage<T> {
  return {
    getItem(key) {
      if (pending.has(key)) return pending.get(key) as StorageValue<T>;
      const raw = localStorage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    },
    setItem(key, value) {
      pending.set(key, value);
      timer ??= setTimeout(flushSaves, 1000);
    },
    removeItem(key) {
      pending.delete(key);
      localStorage.removeItem(key);
    },
  };
}
