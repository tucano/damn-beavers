import { usePanelPreferences } from '@/store/panelPreferences';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/useProjectStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useWoodStore } from '@/store/useWoodStore';
import { WORKSHOP_COST } from '@/config/game';
import { RiverProjects } from './RiverProjects';

beforeEach(() => {
  usePanelPreferences.setState({ overrides: ['riverbank-projects'] });
});

it('unlocks field protection and surveying with the first workshop', () => {
  useProjectStore.getState().reset();
  useLodgeStore.setState({ lodges: 1 });
  useWoodStore.setState({ wood: WORKSHOP_COST });
  render(<RiverProjects />);
  fireEvent.click(screen.getByRole('button', { name: /Build Workshop/ }));
  expect(screen.getByRole('button', { name: /Protect Field/ })).toBeDisabled();
  expect(screen.getByRole('button', { name: /Survey Riverbank/ })).toBeDisabled();
  expect(useWoodStore.getState().wood).toBe(0);
});
