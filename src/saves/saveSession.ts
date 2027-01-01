import { storagePrefix } from '@/config/environment';

// Home imports stores that hydrate (and can migrate saves) at module load.
// Do not even import it until this document owns the origin's save.
export async function runSaveSession(
  locks: LockManager | undefined,
  start: () => Promise<void>,
  blocked: (reason: 'busy' | 'unsupported') => void,
) {
  if (!locks) {
    blocked('unsupported');
    return;
  }
  await locks.request(`${storagePrefix}:save`, { ifAvailable: true }, async lock => {
    if (!lock) {
      blocked('busy');
      return;
    }
    const closed = new Promise<void>(resolve => {
      window.addEventListener('pagehide', () => resolve(), { once: true });
    });
    await start();
    await closed;
  });
}
