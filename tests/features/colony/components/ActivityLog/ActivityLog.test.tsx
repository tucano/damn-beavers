import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { render, screen, act } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useLogStore } from '@/store/logStore';
import { ActivityLog } from '@/features/colony/components/ActivityLog/ActivityLog';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

it('replaces the empty message and lists the newest activity first', () => {
  useLogStore.getState().reset();
  render(<ActivityLog />);
  expect(screen.getByText(/No activity yet/)).toBeVisible();
  act(() => {
    useLogStore.getState().addLog('First lodge built');
    useLogStore.getState().addLog('New arrival');
  });
  expect(screen.queryByText(/No activity yet/)).toBeNull();
  const messages = screen.getAllByRole('paragraph');
  expect(messages[0]).toHaveTextContent('New arrival');
  expect(messages[1]).toHaveTextContent('First lodge built');
});
