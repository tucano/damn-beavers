import { storagePrefix } from '@/config/environment';
import { expect, it, vi } from 'vitest';
import { runSaveSession } from '@/store/saveSession';

it('starts only the owner, holds the lock until pagehide and lets the next owner load fresh data', async () => {
  let held = false;
  const locks = {
    request: vi.fn(async (name, options, callback) => {
      expect(name).toBe(`${storagePrefix}:save`);
      expect(options).toEqual({ ifAvailable: true });
      if (held) return callback(null);
      held = true;
      try {
        await callback({ name });
      } finally {
        held = false;
      }
    }),
  } as unknown as LockManager;
  const blocked = vi.fn();
  const snapshots: string[] = [];
  const start = async () => { snapshots.push(localStorage.getItem('berry-storage') ?? 'empty'); };
  const owner = runSaveSession(locks, start, blocked);
  localStorage.setItem('berry-storage', '1000');
  await runSaveSession(locks, start, blocked);
  expect(blocked).toHaveBeenCalledWith('busy');
  expect(snapshots).toEqual(['empty']);
  window.dispatchEvent(new Event('pagehide'));
  await owner;
  const next = runSaveSession(locks, start, blocked);
  expect(snapshots).toEqual(['empty', '1000']);
  window.dispatchEvent(new Event('pagehide'));
  await next;
  localStorage.removeItem('berry-storage');
});

it('does not open a writable session when locking is unavailable', async () => {
  const start = vi.fn();
  const blocked = vi.fn();
  await runSaveSession(undefined, start, blocked);
  expect(start).not.toHaveBeenCalled();
  expect(blocked).toHaveBeenCalledWith('unsupported');
});
