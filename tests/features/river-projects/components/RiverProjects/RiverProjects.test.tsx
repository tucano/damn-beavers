import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/projectStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { constructionTicks } from '@/utils/construction';
import { WORKSHOP_COST } from '@/config/game';
import { RiverProjects } from '@/features/river-projects/components/RiverProjects/RiverProjects';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

it('unlocks bush protection and surveying with the first workshop', () => {
  useProjectStore.getState().reset();
  useLodgeStore.setState({ lodges: 1 });
  useWoodStore.setState({ wood: WORKSHOP_COST });
  render(<RiverProjects />);
  fireEvent.click(screen.getByRole('button', { name: /Build Workshop/ }));
  expect(screen.queryByRole('button', { name: /Survey Riverbank/ })).not.toBeInTheDocument();
  act(() => useTimeStore.getState().advanceTicks(constructionTicks('workshop')));
  expect(screen.queryByRole('button', { name: /Protect Bush/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Survey Riverbank/ })).toBeDisabled();
  expect(useWoodStore.getState().wood).toBe(0);
});
