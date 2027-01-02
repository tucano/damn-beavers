import * as environment from '@/config/environment';
import { environmentFor } from '@/config/runtime';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { version } from '../../../../package.json';
import { Footer } from '@/components/layout/Footer/Footer';

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it('links the copyright and current package version and includes a closed license dialog', () => {
  render(<Footer />);
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: '© 2026 tucano' })).toHaveAttribute('href', 'https://github.com/tucano');
  expect(screen.getByRole('button', { name: 'MIT License' })).toHaveAttribute('aria-haspopup', 'dialog');
  const dialog = screen.getByRole('dialog', { hidden: true });
  expect(dialog).not.toHaveAttribute('open');
  expect(dialog).toHaveTextContent('Copyright (c) 2026 tucano');
  expect(screen.getByRole('link', { name: 'v' + version })).toHaveAttribute('href', expect.stringContaining('/docs/CHANGELOG.md'));
});

it.each(['development', 'staging', 'production'])('checks Git commit visibility in %s', mode => {
  vi.spyOn(environment, 'debugEnabled', 'get').mockReturnValue(environmentFor(mode).debug);
  vi.stubEnv('VITE_GIT_COMMIT', 'a1b2c3d');
  render(<Footer />);

  const commit = screen.queryByText('(a1b2c3d)');
  if (mode !== 'production') {
    expect(commit).toBeVisible();
  } else {
    expect(commit).not.toBeInTheDocument();
  }
});
