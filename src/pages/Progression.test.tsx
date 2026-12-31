import { beforeEach, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useMudStore } from '@/store/useMudStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useTimeStore } from '@/store/useTimeStore';
import { useWoodStore } from '@/store/useWoodStore';
import Home from './Home';

beforeEach(() => {
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBerryStore.getState().reset();
  useLodgeStore.getState().reset();
  useProjectStore.getState().reset();
  useBerryFieldStore.setState({ berryFields: 1 });
});

it.each([true, false])('waits for the return decision, advance = %s', advance => {
  useTimeStore.setState({ offlineDays: advance ? 400 : 12 });
  render(<Home />);
  expect(screen.queryByText('Village Actions')).toBeNull();
  expect(!!screen.queryByText(/limited to one year/)).toBe(advance);
  fireEvent.click(screen.getByRole('button', { name: advance ? 'Advance 400 days' : 'Skip elapsed time' }));
  expect(screen.getByText('Village Actions')).toBeVisible();
  expect(useBerryStore.getState().berries).toBeCloseTo(advance ? 2520 : 0);
});

it('unlocks digging, updates the winter balance and stops at the last field', () => {
  useTimeStore.getState().setPaused(true);
  useLodgeStore.setState({ lodges: 1 });
  useWoodStore.setState({ wood: 25 });
  useMudStore.setState({ mud: 5 });
  useBeaverStore.getState().addBeavers(1);
  render(<Home />);
  fireEvent.click(screen.getByRole('button', { name: /Build Workshop/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Assign 1 Mud Digger' }));
  expect(screen.getByTestId('beaver-item-0')).toHaveTextContent('Mud Digger');
  expect(screen.getByText(/Assign a Mud Digger/)).toBeVisible();
  const protect = screen.getByRole('button', { name: /Protect Field/ });
  expect(screen.getByText(/Enough mud to protect/)).toBeVisible();
  expect(protect).toHaveTextContent('+3.15 berries per winter day');
  fireEvent.click(protect);
  expect(screen.getByText('+6.30 − 8.50')).toBeVisible();
  expect(screen.getByText('Mud 2.50')).toBeVisible();
  expect(protect).toBeDisabled();
  expect(screen.getByText(/Plant another field/)).toBeVisible();
});
