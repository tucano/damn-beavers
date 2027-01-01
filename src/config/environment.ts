import { environmentFor, environments } from './runtime';

const environment = environmentFor(import.meta.env.MODE);
export const { storagePrefix } = environment;
// Vite can remove the entire debug panel from the production bundle.
export const debugEnabled = import.meta.env.DEV && environment.debug;
export const isStorybook = Boolean(import.meta.env.VITE_STORYBOOK_PREVIEW);

// Before local development had its own namespace, Vite saved under the release key.
export const previousSaveKey = environment === environments.development
  && location.origin === 'http://localhost:5173'
  ? `${environments.production.storagePrefix}:save:v1` : null;
export const readLegacyRecords = environment === environments.production || previousSaveKey !== null;
