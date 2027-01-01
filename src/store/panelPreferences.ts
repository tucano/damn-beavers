import { storagePrefix } from '@/config/environment';
import { create } from 'zustand';

const storageKey = `${storagePrefix}:panel-preferences`;

// Keep only panels whose visibility differs from the initial layout.
function readOverrides(): string[] {
  if (import.meta.env.VITE_STORYBOOK_PREVIEW) return [];
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(saved)) {
      const legacy = saved.filter(id => typeof id === 'string').map(id => id === 'dev-controls' ? 'debug-panel' : id);
      return ['your-beavers', 'statistics', 'activity-log', 'debug-panel', 'job-board', 'riverbank-projects', 'welcome-back'].reduce(
        (ids, id) => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id], legacy,
      );
    }
    if (saved && typeof saved === 'object' && 'overrides' in saved && Array.isArray(saved.overrides)) {
      const overrides = saved.overrides.filter(id => typeof id === 'string').map(id => id === 'dev-controls' ? 'debug-panel' : id);
      if ('version' in saved && saved.version === 2) {
        return ['job-board', 'riverbank-projects', 'welcome-back'].reduce(
          (ids, id) => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id], overrides,
        );
      }
      return overrides;
    }
    return [];
  } catch {
    return [];
  }
}

export const usePanelPreferences = create(() => ({ overrides: readOverrides() }));

function save(overrides: string[]) {
  usePanelPreferences.setState({ overrides });
  if (import.meta.env.VITE_STORYBOOK_PREVIEW) return;
  try {
    if (overrides.length) localStorage.setItem(storageKey, JSON.stringify({ version: 3, overrides }));
    else localStorage.removeItem(storageKey);
  } catch {
    // Keep the layout usable for this visit if browser storage is unavailable.
  }
}

export function togglePanel(id: string) {
  const { overrides } = usePanelPreferences.getState();
  save(overrides.includes(id) ? overrides.filter(panel => panel !== id) : [...overrides, id]);
}

export function resetPanelPreferences() {
  save([]);
}
