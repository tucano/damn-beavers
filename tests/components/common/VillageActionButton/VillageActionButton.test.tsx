import userEvent from '@testing-library/user-event';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Wheat } from 'lucide-react';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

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

it('shows extra details on focus for disabled actions and dismisses them with Escape', async () => {
  const user = userEvent.setup();
  render(<VillageActionButton label="Plant" subLabel="10 berries" icon={Wheat} variant="field"
    disabled onClick={() => {}} tooltip="Produces berries each day." />);
  const button = screen.getByRole('button', { name: /Plant/ });
  expect(button).toHaveAccessibleDescription('Produces berries each day.');
  expect(button).not.toHaveTextContent('Produces berries');
  expect(screen.queryByRole('tooltip')).toBeNull();
  await user.tab();
  expect(screen.getByRole('tooltip')).toBeVisible();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('tooltip')).toBeNull();
  await user.hover(screen.getByRole('group', { name: 'Plant details' }));
  expect(screen.getByRole('tooltip')).toBeVisible();
  await user.unhover(screen.getByRole('group', { name: 'Plant details' }));
  expect(screen.queryByRole('tooltip')).toBeNull();
});
