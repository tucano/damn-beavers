import { storagePrefix } from '@/config/environment';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { setLanguage } from '@/i18n';
import { LanguageSelect } from '@/components/common/LanguageSelect/LanguageSelect';

afterEach(() => {
  vi.restoreAllMocks();
  setLanguage('en');
  localStorage.removeItem(`${storagePrefix}:language`);
});

it('keeps the language usable when storage is denied', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException(); });
  render(<LanguageSelect />);
  fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'it' } });
  expect(screen.getByLabelText('Lingua')).toHaveValue('it');
  expect(document.documentElement.lang).toBe('it');
});
