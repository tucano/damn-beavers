import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/useProjectStore';
import { useWoodStore } from '@/store/useWoodStore';
import { RESEARCH_COST, SURVEY_WORK } from '@/config/game';
import { Research } from '@/features/river-projects/components/Research/Research';

it('offers irrigation when science is sufficient but wood is scarce', () => {
  useProjectStore.setState({ survey: SURVEY_WORK, science: RESEARCH_COST });
  useWoodStore.setState({ wood: 0 });
  render(<Research />);
  expect(screen.getByRole('button', { name: /Build Food Store/ })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: /Research Irrigation/ }));
  expect(screen.getByText(/Irrigation ready/)).toBeVisible();
  expect(useProjectStore.getState().science).toBe(0);
});
