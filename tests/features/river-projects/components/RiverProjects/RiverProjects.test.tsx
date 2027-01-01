import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/projectStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useWoodStore } from '@/store/resourceStore';
import { WORKSHOP_COST } from '@/config/game';
import { RiverProjects } from '@/features/river-projects/components/RiverProjects/RiverProjects';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

it('unlocks field protection and surveying with the first workshop', () => {
  useProjectStore.getState().reset();
  useLodgeStore.setState({ lodges: 1 });
  useWoodStore.setState({ wood: WORKSHOP_COST });
  render(<RiverProjects />);
  fireEvent.click(screen.getByRole('button', { name: /Build Workshop/ }));
  expect(screen.queryByRole('button', { name: /Protect Field/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Survey Riverbank/ })).toBeDisabled();
  expect(useWoodStore.getState().wood).toBe(0);
});
