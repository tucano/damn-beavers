import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useTimeStore } from '@/store/timeStore';
import { useBerryStore } from '@/store/resourceStore';
import { useProjectStore } from '@/store/projectStore';
import { OfflineReturn } from '@/features/saves/components/OfflineReturn/OfflineReturn';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

it('shows combined food stocks and lets the player skip catch-up', () => {
  useTimeStore.setState({ days: 5, ticks: 50, offlineDays: 12 });
  useBerryStore.setState({ berries: 3 });
  useProjectStore.setState({ stored: 7 });
  render(<OfflineReturn />);
  expect(screen.getByText(/10.00 berries/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Skip elapsed time' }));
  expect(useTimeStore.getState()).toMatchObject({ days: 5, ticks: 50, offlineDays: 0 });
});
