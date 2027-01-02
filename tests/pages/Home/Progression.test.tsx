import { useProgressionStore } from '@/store/progressionStore';
import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProjectStore } from '@/store/projectStore';
import { useTimeStore } from '@/store/timeStore';
import { constructionTicks } from '@/utils/construction';
import Home from '@/pages/Home/Home';
import { DEFAULT_GAME_CONFIG } from '@/config/game';

vi.mock('@/features/colony/components/ColonyView/RiverEffects', () => ({ RiverEffects: () => null }));

function riverbankProjects() {
  return within(screen.getByRole('heading', { name: 'Riverbank Projects' }).closest('section')!);
}

beforeEach(() => {
  useProgressionStore.getState().reset();
  usePanelPreferencesStore.setState({ overrides: [] });
});

beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBerryStore.getState().reset();
  useLodgeStore.getState().reset();
  useProjectStore.getState().reset();
  useBerryBushStore.setState({ berryBushes: 1 });
});

afterEach(() => vi.restoreAllMocks());

it.each([true, false])('waits for the return decision, advance = %s', advance => {
  useTimeStore.setState({ offlineDays: advance ? 400 : 12 });
  render(<Home />);
  expect(screen.queryByText('Village Actions')).toBeNull();
  expect(!!screen.queryByText(/limited to one year/)).toBe(advance);
  fireEvent.click(screen.getByRole('button', { name: advance ? 'Advance 400 days' : 'Skip elapsed time' }));
  expect(screen.getByText('Village Actions')).toBeVisible();
  expect(useBerryStore.getState().berries).toBeCloseTo(advance ? 1000 : 0);
});

it('unlocks digging, updates the winter balance and stops at the last bush', () => {
  useTimeStore.getState().setPaused(true);
  useLodgeStore.setState({ lodges: 1 });
  useWoodStore.setState({ wood: 25 });
  useBerryStore.setState({ berries: 100 });
  useMudStore.setState({ mud: 10 });
  useBeaverStore.getState().addBeavers(1);
  render(<Home />);
  const projects = riverbankProjects();
  fireEvent.click(projects.getByRole('button', { name: /Build Workshop/ }));
  act(() => useTimeStore.getState().advanceTicks(constructionTicks('workshop')));
  fireEvent.click(screen.getByRole('button', { name: 'Assign 1 Mud Digger' }));
  expect(screen.getByTestId('beaver-item-0')).toHaveTextContent('Mud Digger');
  expect(screen.getByText(/Assign a Mud Digger/)).toBeVisible();
  const protect = projects.getByRole('button', { name: /Protect Bush/ });
  expect(screen.getByText(/Enough mud to protect/)).toBeVisible();
  expect(protect).toHaveTextContent('+3.15 berries per winter day');
  fireEvent.click(protect);
  expect(protect).toHaveTextContent('Under construction');
  act(() => useTimeStore.getState().advanceTicks(constructionTicks('riverbank')));
  expect(screen.getByText('+6.30 − 9.50')).toBeVisible();
  expect(screen.getByText('Mud 2.50')).toBeVisible();
  expect(protect).toBeDisabled();
  expect(screen.getByText(/Plant another bush/)).toBeVisible();
});

it('takes a colony from survey funding to irrigation and a higher berry harvest', () => {
  useTimeStore.getState().setPaused(true);
  useLodgeStore.setState({ lodges: 1 });
  useProjectStore.setState({ workshop: true });
  useWoodStore.setState({ wood: 35 });
  useMudStore.setState({ mud: 6 });
  useBerryStore.setState({ berries: 500 });
  useBeaverStore.getState().addBeavers(2);
  render(<Home />);
  const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
  click(/Survey Riverbank/);
  expect(screen.getByText(/Assign a Surveyor/)).toBeVisible();
  click(/^Assign all Surveyors$/);
  const surveyDays = DEFAULT_GAME_CONFIG.SURVEY_DAYS / 2;
  expect(screen.getByText(/10 days remaining/)).toBeVisible();
  act(() => useTimeStore.getState().advanceDays(surveyDays));
  click(/^Assign all Researchers$/);
  expect(screen.getByRole('button', { name: /Research Irrigation/ })).toBeDisabled();
  act(() => useTimeStore.getState().advanceDays(8));
  click(/^Unassign all Researchers$/);
  click(/Research Irrigation/);
  click(/^Assign 1 Irrigator$/);
  expect(screen.getByText('+3.15 − 19.00')).toBeVisible();
  expect(screen.getByText('Installations to build · 1')).toBeVisible();
  expect(screen.queryByRole('button', { name: /Build Food Store/ })).not.toBeInTheDocument();
  act(() => useTimeStore.getState().advanceDays(1));
  expect(screen.getByText('+6.30 − 19.00')).toBeVisible();
  expect(screen.getByText('Bushes equipped for irrigation · 1 / 1')).toBeVisible();
  expect(useWoodStore.getState().wood).toBe(18);
  expect(useMudStore.getState().mud).toBe(0);
  expect(useBerryStore.getState().berries).toBeCloseTo(500 - (surveyDays + 8) * 15.85 - 12.7 - 0.315);
});
