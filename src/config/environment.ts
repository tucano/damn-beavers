import { environmentFor } from './runtime';

const environment = environmentFor(import.meta.env.MODE);
export const { storagePrefix } = environment;
// Vite can remove the entire debug panel from the production bundle.
export const debugEnabled = import.meta.env.DEV && environment.debug;
export const isStorybook = Boolean(import.meta.env.VITE_STORYBOOK_PREVIEW);
