import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/projectStore';
import { useWoodStore } from '@/store/resourceStore';
import { RESEARCH_COST, SURVEY_WORK } from '@/config/game';
import { Research } from '@/features/river-projects/components/Research/Research';

it('offers irrigation when science is sufficient but wood is scarce', () => {
  useProjectStore.setState({ survey: SURVEY_WORK, science: RESEARCH_COST });
  useWoodStore.setState({ wood: 0 });
  render(<Research />);
  expect(screen.queryByRole('button', { name: /Build Food Store/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Research Irrigation/ }));
  expect(screen.getByText(/Assign Irrigators on the Job Board/)).toBeVisible();
  expect(useProjectStore.getState().science).toBe(0);
});
