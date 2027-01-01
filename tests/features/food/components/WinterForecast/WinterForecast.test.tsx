import { act, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useTimeStore } from '@/store/useTimeStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';

it('counts stored food toward the final winter day for projected residents', () => {
  useTimeStore.setState({ ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY });
  useBerryFieldStore.setState({ berryFields: 0 });
  useBerryStore.setState({ berries: 1 });
  useProjectStore.setState({ stored: 7.5 });
  render(<WinterForecast population={1} />);
  expect(screen.getByText(/Current residents/)).toHaveTextContent('Winter left · 1 day');
  expect(screen.getByText(/8.50 berries needed/)).toHaveTextContent('covered by stocks');
});

it('changes the housing forecast for later winters independently of stocks', () => {
  useBerryFieldStore.setState({ berryFields: 1 });
  useProjectStore.setState({ protectedFields: 0, irrigation: false, stored: 0 });
  useTimeStore.setState({ ticks: 696 });
  useBerryStore.setState({ berries: 105.8 });
  const { container } = render(<WinterForecast population={2} preview />);
  expect(screen.getByText(/If all 2 housing places are filled/)).toBeVisible();
  expect(screen.getByText(/Winter food needed/)).toHaveTextContent('17.00 berries/day · Fields produce: 3.15/day');
  expect(screen.getByText(/Daily shortfall/)).toHaveTextContent('13.85 berries');
  const before = container.textContent;
  act(() => {

    useBerryStore.setState({ berries: 500 });
    useProjectStore.setState({ stored: 100 });
  });
  expect(container.textContent).toBe(before);
  act(() => useTimeStore.setState({ ticks: 1000 }));
  expect(screen.getByText(/Winter food needed/)).toHaveTextContent('1.575/day');
  act(() => useBerryFieldStore.setState({ berryFields: 12 }));
  expect(screen.getByText(/Daily surplus/)).toHaveTextContent('1.90 berries');
});
