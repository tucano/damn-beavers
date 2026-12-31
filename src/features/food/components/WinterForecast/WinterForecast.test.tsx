import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useTimeStore } from '@/store/useTimeStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { WinterForecast } from './WinterForecast';

it('counts stored food toward the final winter day for projected residents', () => {
  useTimeStore.setState({ ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY });
  useBerryFieldStore.setState({ berryFields: 0 });
  useBerryStore.setState({ berries: 1 });
  useProjectStore.setState({ stored: 7.5 });
  render(<WinterForecast population={1} preview />);
  expect(screen.getByText(/If full after purchase/)).toHaveTextContent('Winter left · 1 day');
  expect(screen.getByText(/8.50 berries needed/)).toHaveTextContent('covered by stocks');
});
