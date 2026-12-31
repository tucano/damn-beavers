import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Wheat } from 'lucide-react';
import { VillageActionButton } from './VillageActionButton';

it('keeps costs visible while disabled and handles enabled clicks', () => {
  const onClick = vi.fn();
  const props = { label: 'Plant', subLabel: '10 berries', icon: Wheat, variant: 'field' as const, onClick };
  const { rerender } = render(<VillageActionButton {...props} disabled />);
  const button = screen.getByRole('button', { name: /Plant/ });
  expect(button).toHaveTextContent('10 berries');
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
  rerender(<VillageActionButton {...props} />);
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
});
