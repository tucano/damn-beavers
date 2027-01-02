// Browser scheduling and diagnostics. None of these change the colony's rules.
export const SAVE_DELAY_MS = 1000;
// Increment when the colony save format changes incompatibly.
export const SAVE_FORMAT_VERSION = 2;
export const PROJECT_SAVE_VERSION = 1;
export const MAX_LOG_ENTRIES = 50;
export const BATCH_INTERVAL_MS = 20;
export const MAX_TICKS_PER_BATCH = 250;

export const DEBUG_SPEED = 100;
export const DEBUG_BERRIES = 1000;
export const DEBUG_WOOD = 10;
export const DEBUG_MUD = 10;
export const DEBUG_SCIENCE = 10;

export const environments = {
  development: { storagePrefix: 'damn-beavers-local', debug: true },
  staging: { storagePrefix: 'damn-beavers-devel', debug: true },
  production: { storagePrefix: 'damn-beavers', debug: false },
} as const;

export function environmentFor(mode: string) {
  if (mode === 'development' || mode === 'test') return environments.development;
  if (mode === 'staging') return environments.staging;
  return environments.production;
}
