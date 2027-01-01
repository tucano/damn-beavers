import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useProjectStore } from '@/store/useProjectStore';
import { SURVEY_WORK } from '@/config/game';
import { Survey } from '@/features/river-projects/components/Survey/Survey';

it('shows paused survey progress and how to resume it', () => {
  useProjectStore.setState({ workshop: true, survey: SURVEY_WORK / 2 });
  render(<Survey />);
  expect(screen.getByRole('progressbar', { name: 'Riverbank survey' })).toHaveValue(SURVEY_WORK / 2);
  expect(screen.getByText('50%')).toBeVisible();
  expect(screen.getByText(/Assign a Surveyor/)).toBeVisible();
});
