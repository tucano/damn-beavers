import { storagePrefix } from '@/config/environment';
import { beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

it('preserves saved visibility when migrating the earlier collapsed defaults', async () => {
  localStorage.setItem(`${storagePrefix}:panel-preferences`, JSON.stringify(['statistics', 'job-board']));
  const { usePanelPreferencesStore } = await import('@/store/panelPreferencesStore');
  const overrides = usePanelPreferencesStore.getState().overrides;
  const expanded = (id: string) => !overrides.includes(id);
  expect(expanded('statistics')).toBe(true);
  expect(expanded('job-board')).toBe(true);
  expect(expanded('activity-log')).toBe(false);
  expect(expanded('debug-panel')).toBe(false);
});

it('restores the new defaults on full reset and persists later choices', async () => {
  const { usePanelPreferencesStore, togglePanel, resetPanelPreferences } = await import('@/store/panelPreferencesStore');
  togglePanel('statistics');
  vi.resetModules();
  const restored = await import('@/store/panelPreferencesStore');
  expect(restored.usePanelPreferencesStore.getState().overrides).toEqual(['statistics']);
  resetPanelPreferences();
  expect(usePanelPreferencesStore.getState().overrides).toEqual([]);
  expect(localStorage.getItem(`${storagePrefix}:panel-preferences`)).toBeNull();
});

it('preserves the layout saved before every panel started expanded', async () => {
  localStorage.setItem(`${storagePrefix}:panel-preferences`, JSON.stringify({
    version: 2, overrides: ['statistics', 'job-board'],
  }));
  const { usePanelPreferencesStore } = await import('@/store/panelPreferencesStore');
  expect(usePanelPreferencesStore.getState().overrides).toEqual(['statistics', 'riverbank-projects', 'welcome-back']);
});

it('starts every panel expanded without saved preferences', async () => {
  const { usePanelPreferencesStore } = await import('@/store/panelPreferencesStore');
  expect(usePanelPreferencesStore.getState().overrides).toEqual([]);
});
