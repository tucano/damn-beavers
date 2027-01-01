import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { flushSaves, saveStorage, SAVE_KEY, useSaveError } from '@/saves/saveStorage';
import { SaveWarning } from '@/features/saves/components/SaveWarning/SaveWarning';

it.each([
  ['QuotaExceededError', 'Browser storage is full'],
  ['SecurityError', 'Storage access was denied'],
  ['UnknownError', 'The browser could not save your colony'],
])('explains %s until an in-place retry saves pending progress', (name, message) => {
  localStorage.clear();
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Write failed', name);
  });
  try {
    saveStorage().setItem('berry-storage', { state: { berries: 20 } });
    flushSaves();
    render(<SaveWarning />);
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    fireEvent.click(screen.getByRole('button', { name: 'Retry save' }));
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(localStorage.getItem(SAVE_KEY)).toBeNull();
    write.mockRestore();
    fireEvent.click(screen.getByRole('button', { name: 'Retry save' }));
    expect(screen.queryByRole('alert')).toBeNull();
    const snapshot = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    expect(JSON.parse(snapshot.records['berry-storage']).state.berries).toBe(20);
  } finally {
    write.mockRestore();
    useSaveError.setState(null);
    flushSaves();
  }
});
