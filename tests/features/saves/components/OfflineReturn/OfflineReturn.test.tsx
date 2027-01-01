import { usePanelPreferences } from '@/store/panelPreferences';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useTimeStore } from '@/store/useTimeStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useProjectStore } from '@/store/useProjectStore';
import { OfflineReturn } from '@/features/saves/components/OfflineReturn/OfflineReturn';

beforeEach(() => {
  usePanelPreferences.setState({ overrides: [] });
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
