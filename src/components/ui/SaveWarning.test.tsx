import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { flushSaves, saveStorage, SAVE_KEY, useSaveError } from '@/store/saveStorage';
import { SaveWarning } from './SaveWarning';

it('warns about unsaved progress until an in-place retry succeeds', () => {
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });
  try {
    saveStorage().setItem('berry-storage', { state: { berries: 20 } });
    flushSaves();
    render(<SaveWarning />);
    expect(screen.getByRole('alert')).toHaveTextContent('Browser storage is full');
    fireEvent.click(screen.getByRole('button', { name: 'Retry save' }));
    expect(screen.getByRole('alert')).toBeVisible();
    write.mockRestore();
    fireEvent.click(screen.getByRole('button', { name: 'Retry save' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(localStorage.getItem(SAVE_KEY)).toContain('berries');
  } finally {
    write.mockRestore();
    useSaveError.setState(null);
    flushSaves();
  }
});
