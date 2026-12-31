import { create } from 'zustand';

const storageKey = 'damn-beavers:panel-preferences';
// Keep only panels whose visibility differs from the initial layout.
function readOverrides(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export const usePanelPreferences = create(() => ({ overrides: readOverrides() }));

function save(overrides: string[]) {
  usePanelPreferences.setState({ overrides });
  try {
    if (overrides.length) localStorage.setItem(storageKey, JSON.stringify(overrides));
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
